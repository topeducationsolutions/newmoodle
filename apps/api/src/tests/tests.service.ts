import { Injectable, BadRequestException } from '@nestjs/common'
import { PrismaService } from '../common/prisma/prisma.service'
import Anthropic from '@anthropic-ai/sdk'
import { createClient } from '@supabase/supabase-js'
import AdmZip from 'adm-zip'
import * as path from 'path'

const IMAGE_EXTENSIONS = ['.png', '.jpg', '.jpeg', '.webp', '.gif']

@Injectable()
export class TestsService {
  private claude: Anthropic
  private supabase: ReturnType<typeof createClient>

  constructor(private prisma: PrismaService) {
    this.claude = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })
    this.supabase = createClient(
      process.env.SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_KEY!
    )
  }

  // ─── ZIP UPLOAD ──────────────────────────────────────────────────
  async uploadZip(file: Express.Multer.File, userId: string, source = 'SAT') {
    if (!file) throw new BadRequestException('ZIP dosyası gerekli')
    if (!file.originalname.endsWith('.zip')) {
      throw new BadRequestException('Sadece .zip dosyası kabul edilir')
    }

    // ZIP aç
    let zip: AdmZip
    try {
      zip = new AdmZip(file.buffer)
    } catch {
      throw new BadRequestException('Geçersiz ZIP dosyası')
    }

    const entries = zip.getEntries()

    // Folder adını bul (test adı)
    // ZIP içinde "SAT_Test_1/1.png" gibi bir yapı bekliyoruz
    // ya da sadece "1.png", "2.png" gibi düz dosyalar
    let testName = path.parse(file.originalname).name  // default: ZIP adı
    const imageEntries: { name: string; buffer: Buffer; order: number }[] = []

    for (const entry of entries) {
      if (entry.isDirectory) {
        // İlk klasör adını test adı yap
        const folderName = entry.entryName.replace(/\/$/, '').split('/')[0]
        if (folderName) testName = folderName
        continue
      }

      const ext = path.extname(entry.name).toLowerCase()
      if (!IMAGE_EXTENSIONS.includes(ext)) continue

      // Dosya adından sıra numarasını çıkar: "1.png" → 1, "q5.png" → 5
      const numMatch = entry.name.match(/(\d+)/)
      const order = numMatch ? parseInt(numMatch[1]) : imageEntries.length + 1

      imageEntries.push({
        name: entry.entryName,
        buffer: entry.getData(),
        order,
      })
    }

    if (imageEntries.length === 0) {
      throw new BadRequestException('ZIP içinde görsel bulunamadı (PNG/JPG)')
    }

    // Sırala
    imageEntries.sort((a, b) => a.order - b.order)

    // Test kaydı oluştur
    const test = await this.prisma.test.create({
      data: {
        name: testName,
        source: source as any,
        createdBy: userId,
      }
    })

    console.log(`📦 Test "${testName}" oluşturuldu — ${imageEntries.length} görsel işleniyor...`)

    // Her görseli işle (paralel, max 3 aynı anda)
    const results = await this.processInBatches(
      imageEntries,
      async (entry) => this.processImage(test.id, entry, testName),
      3
    )

    const pending = await this.prisma.pendingQuestion.findMany({
      where: { testId: test.id },
      orderBy: { order: 'asc' }
    })

    return {
      testId: test.id,
      testName,
      totalImages: imageEntries.length,
      processed: pending.length,
      pending,
    }
  }

  // ─── TEK GÖRSEL İŞLE ────────────────────────────────────────────
  private async processImage(
    testId: string,
    entry: { name: string; buffer: Buffer; order: number },
    testName: string
  ) {
    // 1. Supabase Storage'a yükle
    const fileName = `tests/${testName}/${entry.order}${path.extname(entry.name)}`
    const { data: uploadData, error: uploadError } = await this.supabase.storage
      .from('question-images')
      .upload(fileName, entry.buffer, {
        contentType: this.getMimeType(entry.name),
        upsert: true,
      })

    if (uploadError) {
      console.error('Storage upload error:', uploadError)
      throw new Error(`Görsel yüklenemedi: ${uploadError.message}`)
    }

    // Public URL al
    const { data: { publicUrl } } = this.supabase.storage
      .from('question-images')
      .getPublicUrl(fileName)

    // 2. Claude Vision ile analiz et
    const analysis = await this.analyzeImageWithClaude(entry.buffer, entry.name)

    // 3. PendingQuestion kaydet
    return this.prisma.pendingQuestion.create({
      data: {
        testId,
        order: entry.order,
        imageUrl: publicUrl,
        detectedType: analysis.type as any,
        detectedText: analysis.questionText,
        detectedOpts: analysis.options || undefined,
        type: analysis.type as any,
      }
    })
  }

  // ─── CLAUDE VISION ANALİZİ ──────────────────────────────────────
  private async analyzeImageWithClaude(imageBuffer: Buffer, filename: string): Promise<{
    type: 'MULTIPLE_CHOICE' | 'SHORT_ANSWER'
    questionText: string
    options?: { letter: string; text: string }[]
  }> {
    try {
      const base64 = imageBuffer.toString('base64')
      const mimeType = this.getMimeType(filename) as any

      const response = await this.claude.messages.create({
        model: 'claude-haiku-4-5-20251001', // Vision için Haiku yeterli ve ucuz
        max_tokens: 500,
        messages: [{
          role: 'user',
          content: [
            {
              type: 'image',
              source: { type: 'base64', media_type: mimeType, data: base64 }
            },
            {
              type: 'text',
              text: `Bu bir matematik sınav sorusunun görseli.

Lütfen analiz et ve SADECE şu JSON formatında yanıt ver:
{
  "type": "MULTIPLE_CHOICE" veya "SHORT_ANSWER",
  "questionText": "görseldeki soru metni (yoksa boş string)",
  "options": [
    {"letter": "A", "text": "seçenek metni"},
    {"letter": "B", "text": "seçenek metni"},
    {"letter": "C", "text": "seçenek metni"},
    {"letter": "D", "text": "seçenek metni"}
  ]
}

Kurallar:
- Görselde A, B, C, D seçenekleri varsa → "MULTIPLE_CHOICE"
- Yoksa → "SHORT_ANSWER"
- "options" alanını sadece MULTIPLE_CHOICE için doldur
- Görseldeki metni okumaya çalış ama okunamıyorsa boş bırak
- SADECE JSON döndür, başka hiçbir şey yazma`
            }
          ]
        }]
      })

      const text = (response.content[0] as any).text?.trim()
      const jsonMatch = text.match(/\{[\s\S]*\}/)
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0])
        return {
          type: parsed.type === 'MULTIPLE_CHOICE' ? 'MULTIPLE_CHOICE' : 'SHORT_ANSWER',
          questionText: parsed.questionText || '',
          options: parsed.options || undefined,
        }
      }
    } catch (e) {
      console.error('Claude Vision error:', e)
    }

    // Fallback: default MULTIPLE_CHOICE
    return { type: 'MULTIPLE_CHOICE', questionText: '' }
  }

  // ─── PENDING GÜNCELLE ────────────────────────────────────────────
  async updatePending(questionId: string, data: any) {
    return this.prisma.pendingQuestion.update({
      where: { id: questionId },
      data: {
        type: data.type,
        answer: data.answer,
        explanation: data.explanation,
        topic: data.topic,
        subtopic: data.subtopic,
        difficulty: data.difficulty,
        tags: data.tags || [],
        status: 'PENDING', // hala pending, finalize bekliyor
      }
    })
  }

  async skipPending(questionId: string) {
    return this.prisma.pendingQuestion.update({
      where: { id: questionId },
      data: { status: 'SKIPPED' }
    })
  }

  // ─── FİNALİZE — Question tablosuna yaz ──────────────────────────
  async finalizeTest(testId: string, userId: string, source = 'SAT') {
    const test = await this.prisma.test.findUnique({
      where: { id: testId },
      include: { pending: { where: { status: 'PENDING' }, orderBy: { order: 'asc' } } }
    })
    if (!test) throw new BadRequestException('Test bulunamadı')

    const toApprove = test.pending.filter(p => p.answer && p.topic)
    let approved = 0
    let skipped = 0

    for (const pending of test.pending) {
      if (!pending.answer || !pending.topic) {
        // Cevap veya konu yoksa atla
        await this.prisma.pendingQuestion.update({
          where: { id: pending.id },
          data: { status: 'SKIPPED' }
        })
        skipped++
        continue
      }

      // Question oluştur
      const question = await this.prisma.question.create({
        data: {
          type: pending.type,
          textEN: pending.detectedText || `${test.name} — Soru ${pending.order}`,
          imageUrl: pending.imageUrl,
          options: pending.type === 'MULTIPLE_CHOICE'
            ? (pending.detectedOpts || [
                { letter: 'A', text: '' }, { letter: 'B', text: '' },
                { letter: 'C', text: '' }, { letter: 'D', text: '' }
              ])
            : undefined,
          answer: pending.answer,
          explanation: pending.explanation || undefined,
          topic: pending.topic,
          subtopic: pending.subtopic || undefined,
          difficulty: pending.difficulty,
          source: (source || test.source) as any,
          tags: [...(pending.tags || []), test.name], // test adını tag olarak ekle
          createdBy: userId,
        }
      })

      // Pending'i APPROVED yap
      await this.prisma.pendingQuestion.update({
        where: { id: pending.id },
        data: { status: 'APPROVED', questionId: question.id }
      })
      approved++
    }

    // Testi finalized yap
    await this.prisma.test.update({
      where: { id: testId },
      data: { isFinalized: true }
    })

    return {
      testName: test.name,
      approved,
      skipped,
      message: `✅ ${approved} soru soru bankasına eklendi, ${skipped} soru atlandı`
    }
  }

  // ─── LİSTELE ─────────────────────────────────────────────────────
  async listTests(userId: string) {
    return this.prisma.test.findMany({
      where: { createdBy: userId },
      orderBy: { createdAt: 'desc' },
      include: {
        _count: { select: { pending: true } }
      }
    })
  }

  async getTest(id: string) {
    return this.prisma.test.findUnique({
      where: { id },
      include: {
        pending: { orderBy: { order: 'asc' } }
      }
    })
  }

  // ─── HELPERS ─────────────────────────────────────────────────────
  private getMimeType(filename: string): string {
    const ext = path.extname(filename).toLowerCase()
    const map: Record<string, string> = {
      '.png': 'image/png',
      '.jpg': 'image/jpeg',
      '.jpeg': 'image/jpeg',
      '.webp': 'image/webp',
      '.gif': 'image/gif',
    }
    return map[ext] || 'image/png'
  }

  private async processInBatches<T, R>(
    items: T[],
    fn: (item: T) => Promise<R>,
    batchSize: number
  ): Promise<R[]> {
    const results: R[] = []
    for (let i = 0; i < items.length; i += batchSize) {
      const batch = items.slice(i, i + batchSize)
      const batchResults = await Promise.all(batch.map(fn))
      results.push(...batchResults)
    }
    return results
  }
}
