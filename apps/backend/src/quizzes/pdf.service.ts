import { Injectable } from '@nestjs/common';
import PDFDocument from 'pdfkit';
import { QuizAttemptDetailsDto } from './dto/quiz-attempt-details.dto';
import { INSIGHT_TYPES } from './quizzes.constants';

@Injectable()
export class PdfService {
  private readonly STYLES = {
    colors: {
      primary: '#6366f1',
      secondary: '#4338ca',
      success: '#10b981',
      successDark: '#15803d',
      successBg: '#dcfce7',
      successPillBg: '#f0fdf4',
      successPillBorder: '#bbf7d0',
      warning: '#f59e0b',
      warningDark: '#92400e',
      warningBg: '#fffbeb',
      danger: '#ef4444',
      dangerDark: '#b91c1c',
      dangerBg: '#fee2e2',
      dangerPillBg: '#fef2f2',
      dangerPillBorder: '#fecaca',
      text: '#0f172a',
      textMuted: '#64748b',
      textSlate: '#94a3b8',
      textLight: '#334155',
      border: '#e2e8f0',
      borderLight: '#f1f5f9',
      bgLight: '#f8fafc',
      badgeBg: '#eef2ff',
    },
    fonts: {
      bold: 'Helvetica-Bold',
      regular: 'Helvetica',
    },
    layout: {
      margin: 50,
      pageWidth: 595,
      contentWidth: 495, // pageWidth - 2*margin
      card: {
        width: 155,
        height: 76,
        gap: 15,
      },
      badge: {
        width: 130,
      },
      sectionGap: 24,
    },
  };

  async generateAttemptPdf(data: QuizAttemptDetailsDto): Promise<Buffer> {
    const doc = new PDFDocument({
      margin: this.STYLES.layout.margin,
      size: 'A4',
    });

    return new Promise((resolve, reject) => {
      const buffers: Buffer[] = [];
      doc.on('data', buffers.push.bind(buffers));
      doc.on('end', () => resolve(Buffer.concat(buffers)));
      doc.on('error', reject);

      this.renderHeader(doc, data);
      this.renderStatCards(doc, data);
      this.renderCategoryChart(doc, data);
      this.renderAiInsights(doc, data);
      this.renderDetailedReview(doc, data);

      doc.end();
    });
  }

  // --- SECTION RENDERERS ---

  private renderHeader(doc: PDFKit.PDFDocument, data: QuizAttemptDetailsDto) {
    const { quizDetail, result } = data;
    const badgeW = this.STYLES.layout.badge.width;
    const badgeX = (this.STYLES.layout.pageWidth - badgeW) / 2;

    // Badge
    this.drawPill(doc, badgeX, doc.y, badgeW, 16, {
      text: 'Quiz Result Analysis',
      bgColor: this.STYLES.colors.badgeBg,
      textColor: this.STYLES.colors.secondary,
      fontSize: 7.5,
    });

    doc.y += this.STYLES.layout.sectionGap;

    // Title
    doc
      .fillColor(this.STYLES.colors.text)
      .fontSize(22)
      .font(this.STYLES.fonts.bold)
      .text(quizDetail.title, {
        align: 'center',
        width: this.STYLES.layout.contentWidth,
      });

    doc.moveDown(0.4);

    // Subtitle
    doc
      .fillColor(this.STYLES.colors.textMuted)
      .fontSize(10)
      .font(this.STYLES.fonts.regular)
      .text('Review your performance and detailed answers below.', {
        align: 'center',
      });

    doc.moveDown(0.3);

    // Date
    doc
      .fillColor(this.STYLES.colors.textSlate)
      .fontSize(9)
      .text(`Attempted on ${new Date(result.completedAt).toLocaleString()}`, {
        align: 'center',
      });

    doc.moveDown(2);
  }

  private renderStatCards(
    doc: PDFKit.PDFDocument,
    data: QuizAttemptDetailsDto,
  ) {
    const { result, quizDetail } = data;
    const scoreY = doc.y;
    const correctCount = result.answers.filter((a) => a.isCorrect).length;
    const totalQuestions = quizDetail.questions.length;
    const accuracy = Math.round((correctCount / totalQuestions) * 100);
    const totalPointsPossible = quizDetail.questions.reduce(
      (acc, q) => acc + q.pointValue,
      0,
    );

    const {
      width: cardW,
      height: cardH,
      gap: cardGap,
    } = this.STYLES.layout.card;
    const margin = this.STYLES.layout.margin;

    // Card 1: Total Score
    this.drawStatCard(doc, margin, scoreY, cardW, cardH, {
      label: 'TOTAL SCORE',
      value: `${result.totalScore}`,
      subValue: `/ ${totalPointsPossible} pts`,
      iconType: 'score',
      iconBg: this.STYLES.colors.badgeBg,
    });

    // Card 2: Correct Answers
    this.drawStatCard(doc, margin + cardW + cardGap, scoreY, cardW, cardH, {
      label: 'CORRECT ANSWERS',
      value: `${correctCount}`,
      subValue: `/ ${totalQuestions} questions`,
      iconType: 'correct',
      iconBg: this.STYLES.colors.successPillBg,
    });

    // Card 3: Accuracy
    const accuracyColor =
      accuracy >= 80
        ? this.STYLES.colors.success
        : accuracy >= 50
          ? this.STYLES.colors.warning
          : this.STYLES.colors.danger;

    this.drawStatCard(
      doc,
      margin + (cardW + cardGap) * 2,
      scoreY,
      cardW,
      cardH,
      {
        label: 'ACCURACY',
        value: `${accuracy}%`,
        subValue: result.performanceCategory.toUpperCase(),
        subValueColor: accuracyColor,
        iconType: 'accuracy',
        iconBg: this.STYLES.colors.warningBg,
      },
    );

    doc.y = scoreY + cardH + 20;
  }

  private renderCategoryChart(
    doc: PDFKit.PDFDocument,
    data: QuizAttemptDetailsDto,
  ) {
    const { result } = data;
    if (!result.categoryPerformance || result.categoryPerformance.length === 0)
      return;

    this.ensureSpace(doc, 220);

    doc.moveDown(1);
    doc
      .fillColor(this.STYLES.colors.text)
      .fontSize(12)
      .font(this.STYLES.fonts.bold)
      .text('Performance by Category', this.STYLES.layout.margin, doc.y);

    // Legend
    const legendY = doc.y;
    this.drawLegendItem(
      doc,
      340,
      legendY + 1,
      'Your Score',
      this.STYLES.colors.primary,
    );
    this.drawLegendItem(
      doc,
      410,
      legendY + 1,
      'Max Possible',
      this.STYLES.colors.border,
    );

    doc.moveDown(1.4);

    // Chart dimensions
    const chartL = 70;
    const chartR = 545;
    const chartW = chartR - chartL;
    const chartTop = doc.y;
    const chartH = 170;
    const chartBot = chartTop + chartH;

    const cats = result.categoryPerformance;
    const maxVal = Math.max(...cats.map((c) => c.totalPossibleScore), 1);
    const ySteps = 5;
    const stepVal = Math.ceil(maxVal / ySteps);
    const adjMax = stepVal * ySteps;

    // Grid lines & Y-axis labels
    for (let i = 0; i <= ySteps; i++) {
      const v = i * stepVal;
      const lineY = chartBot - (v / adjMax) * chartH;
      doc
        .moveTo(chartL, lineY)
        .lineTo(chartR, lineY)
        .strokeColor(this.STYLES.colors.borderLight)
        .lineWidth(0.8)
        .stroke();

      doc
        .fillColor(this.STYLES.colors.textSlate)
        .fontSize(7)
        .font(this.STYLES.fonts.regular)
        .text(`${v}`, 42, lineY - 4, { width: 24, align: 'right' });
    }

    // Bars
    const grpW = chartW / cats.length;
    const grpPad = grpW * 0.18;
    const grpUsable = grpW - grpPad * 2;
    const singleBW = grpUsable / 2 - 2;

    cats.forEach((cat, i) => {
      const gx = chartL + i * grpW + grpPad;

      // Max Bar
      const maxBH = (cat.totalPossibleScore / adjMax) * chartH;
      if (maxBH > 0) {
        doc
          .roundedRect(gx + singleBW + 3, chartBot - maxBH, singleBW, maxBH, 2)
          .fill(this.STYLES.colors.border);
      }

      // User Score Bar
      const sBH = (cat.score / adjMax) * chartH;
      if (sBH > 0) {
        doc
          .roundedRect(gx, chartBot - sBH, singleBW, sBH, 2)
          .fill(this.STYLES.colors.primary);
      }

      // X-axis Label
      doc
        .fillColor(this.STYLES.colors.textMuted)
        .fontSize(6.5)
        .text(cat.categoryName, chartL + i * grpW + 2, chartBot + 6, {
          width: grpW - 4,
          align: 'center',
          lineBreak: false,
        });
    });

    // Base line
    doc
      .moveTo(chartL, chartBot)
      .lineTo(chartR, chartBot)
      .strokeColor(this.STYLES.colors.border)
      .lineWidth(1)
      .stroke();

    doc.y = chartBot + 28;
  }

  private renderAiInsights(
    doc: PDFKit.PDFDocument,
    data: QuizAttemptDetailsDto,
  ) {
    const { result } = data;
    if (!result.aiInsights || result.aiInsights.length === 0) return;

    this.ensureSpace(doc, 120);
    doc.moveDown(1);
    doc
      .fillColor(this.STYLES.colors.text)
      .fontSize(12)
      .font(this.STYLES.fonts.bold)
      .text('AI Personalized Insights', this.STYLES.layout.margin, doc.y);
    doc.moveDown(0.8);

    const palette = {
      [INSIGHT_TYPES.STRONGEST]: {
        bg: this.STYLES.colors.warningBg,
        border: '#fde68a',
        title: this.STYLES.colors.warningDark,
        text: '#78350f',
        accent: this.STYLES.colors.warning,
      },
      [INSIGHT_TYPES.SOLID]: {
        bg: this.STYLES.colors.successPillBg,
        border: '#a7f3d0',
        title: '#065f46',
        text: '#064e3b',
        accent: this.STYLES.colors.success,
      },
      [INSIGHT_TYPES.FOCUS]: {
        bg: '#fff1f2',
        border: '#fecdd3',
        title: '#9f1239',
        text: '#881337',
        accent: '#f43f5e',
      },
      [INSIGHT_TYPES.PERFORMANCE]: {
        bg: '#eff6ff',
        border: '#bfdbfe',
        title: '#1e40af',
        text: '#1e3a8a',
        accent: '#3b82f6',
      },
    };

    result.aiInsights.forEach((insight) => {
      const pal = palette[insight.type ?? ''] ?? {
        bg: this.STYLES.colors.bgLight,
        border: this.STYLES.colors.border,
        title: this.STYLES.colors.text,
        text: this.STYLES.colors.textLight,
        accent: this.STYLES.colors.primary,
      };

      doc.font(this.STYLES.fonts.bold).fontSize(10);
      const th = doc.heightOfString(insight.title, { width: 440 });
      doc.font(this.STYLES.fonts.regular).fontSize(9);
      const ch = doc.heightOfString(insight.content, { width: 440 });
      const cardH = th + ch + 32;

      this.ensureSpace(doc, cardH + 10);
      const iy = doc.y;

      doc
        .roundedRect(
          this.STYLES.layout.margin,
          iy,
          this.STYLES.layout.contentWidth,
          cardH,
          8,
        )
        .fillAndStroke(pal.bg, pal.border);
      doc
        .rect(this.STYLES.layout.margin, iy + 8, 4, cardH - 16)
        .fill(pal.accent);

      doc
        .fillColor(pal.title)
        .font(this.STYLES.fonts.bold)
        .fontSize(10)
        .text(insight.title, this.STYLES.layout.margin + 18, iy + 12, {
          width: 440,
        });

      doc
        .fillColor(pal.text)
        .font(this.STYLES.fonts.regular)
        .fontSize(9)
        .text(insight.content, 68, iy + 12 + th + 4, { width: 440 });

      doc.y = iy + cardH + 8;
    });
  }

  private renderDetailedReview(
    doc: PDFKit.PDFDocument,
    data: QuizAttemptDetailsDto,
  ) {
    const { result, quizDetail } = data;

    this.ensureSpace(doc, 150);
    doc.moveDown(1);

    const revHdrY = doc.y;
    doc
      .roundedRect(
        this.STYLES.layout.margin,
        revHdrY,
        this.STYLES.layout.contentWidth,
        34,
        8,
      )
      .fill(this.STYLES.colors.bgLight);
    doc
      .fillColor(this.STYLES.colors.text)
      .fontSize(12)
      .font(this.STYLES.fonts.bold)
      .text('Detailed Review', this.STYLES.layout.margin + 18, revHdrY + 10);

    doc.y = revHdrY + 46;

    quizDetail.questions.forEach((q, index) => {
      const userAnswer = result.answers.find((a) => a.questionId === q.id);
      const isCorrect = !!userAnswer?.isCorrect;
      const earnedPts = isCorrect ? q.pointValue : 0;

      // Estimate question height
      doc.font(this.STYLES.fonts.bold).fontSize(10);
      const qTextH = doc.heightOfString(q.content, { width: 380 });
      const estimatedH = qTextH + q.options.length * 24 + 70;
      this.ensureSpace(doc, estimatedH);

      const cardY = doc.y;

      // Question Number Badge
      const qBadgeBg = isCorrect
        ? this.STYLES.colors.successBg
        : this.STYLES.colors.dangerBg;
      const qBadgeC = isCorrect
        ? this.STYLES.colors.successDark
        : this.STYLES.colors.dangerDark;

      doc
        .roundedRect(this.STYLES.layout.margin, cardY, 22, 22, 4)
        .fill(qBadgeBg);
      doc
        .fillColor(qBadgeC)
        .fontSize(9)
        .font(this.STYLES.fonts.bold)
        .text(`${index + 1}`, this.STYLES.layout.margin, cardY + 6, {
          width: 22,
          align: 'center',
        });

      // Question Text
      doc
        .fillColor(this.STYLES.colors.text)
        .fontSize(10)
        .text(q.content, 80, cardY + 5, { width: 380 });

      // Status Pill & Points
      const pillY = cardY + 6 + qTextH + 4;
      const pillText = isCorrect ? 'CORRECT' : 'INCORRECT';
      this.drawPill(doc, 80, pillY, isCorrect ? 50 : 62, 14, {
        text: pillText,
        bgColor: isCorrect
          ? this.STYLES.colors.successPillBg
          : this.STYLES.colors.dangerPillBg,
        borderColor: isCorrect
          ? this.STYLES.colors.successPillBorder
          : this.STYLES.colors.dangerPillBorder,
        textColor: isCorrect
          ? this.STYLES.colors.successDark
          : this.STYLES.colors.dangerDark,
        fontSize: 6.5,
        borderRadius: 7,
      });

      doc
        .fillColor(this.STYLES.colors.textSlate)
        .fontSize(7)
        .font(this.STYLES.fonts.bold)
        .text(`${earnedPts} / ${q.pointValue} pts`, 460, pillY + 3, {
          width: 90,
          align: 'right',
        });

      // Options
      let optY = pillY + 22;
      q.options.forEach((opt) => {
        const isSel = userAnswer?.optionId === opt.id;
        const isActualCorrect = userAnswer?.correctOptionId === opt.id;

        this.renderOptionRow(doc, optY, opt.content, {
          isCorrect: isActualCorrect && isCorrect,
          isUserChoice: isSel && !isCorrect,
          isUnselectedCorrect: isActualCorrect && !isCorrect,
        });

        optY += 22;
      });

      doc.y = optY + 10;
      doc
        .moveTo(this.STYLES.layout.margin, doc.y)
        .lineTo(this.STYLES.layout.pageWidth - this.STYLES.layout.margin, doc.y)
        .strokeColor(this.STYLES.colors.borderLight)
        .lineWidth(0.5)
        .stroke();
      doc.y += 12;
    });
  }

  // --- DRAWING HELPERS ---

  private drawPill(
    doc: PDFKit.PDFDocument,
    x: number,
    y: number,
    width: number,
    height: number,
    options: {
      text: string;
      bgColor: string;
      textColor: string;
      borderColor?: string;
      fontSize: number;
      borderRadius?: number;
    },
  ) {
    const radius = options.borderRadius ?? 8;
    doc.roundedRect(x, y, width, height, radius).fill(options.bgColor);
    if (options.borderColor) {
      doc.roundedRect(x, y, width, height, radius).stroke(options.borderColor);
    }

    doc
      .fillColor(options.textColor)
      .fontSize(options.fontSize)
      .font(this.STYLES.fonts.bold)
      .text(options.text, x, y + (height / 2 - options.fontSize / 2), {
        width,
        align: 'center',
      });
  }

  private drawStatCard(
    doc: PDFKit.PDFDocument,
    x: number,
    y: number,
    w: number,
    h: number,
    options: {
      label: string;
      value: string;
      subValue: string;
      iconType: 'score' | 'correct' | 'accuracy';
      iconBg: string;
      subValueColor?: string;
    },
  ) {
    doc
      .roundedRect(x, y, w, h, 10)
      .fillAndStroke('#ffffff', this.STYLES.colors.border);

    // Icon container
    doc.roundedRect(x + 12, y + 13, 22, 22, 6).fill(options.iconBg);
    this.drawIcon(doc, options.iconType, x + 23, y + 24);

    // Labels
    doc
      .fillColor(this.STYLES.colors.textSlate)
      .fontSize(7)
      .font(this.STYLES.fonts.bold)
      .text(options.label, x + 41, y + 14);

    doc
      .fillColor(this.STYLES.colors.text)
      .fontSize(20)
      .font(this.STYLES.fonts.bold)
      .text(options.value, x + 41, y + 26);

    doc
      .fillColor(options.subValueColor ?? this.STYLES.colors.textSlate)
      .fontSize(8)
      .font(this.STYLES.fonts.regular)
      .text(options.subValue, x + 41, y + 50);
  }

  private drawIcon(
    doc: PDFKit.PDFDocument,
    type: 'score' | 'correct' | 'accuracy',
    x: number,
    y: number,
  ) {
    doc.save();
    if (type === 'score') {
      doc.roundedRect(x - 5, y - 6, 10, 8, 2).fill(this.STYLES.colors.primary);
      doc.rect(x - 1.5, y + 2, 3, 3).fill(this.STYLES.colors.primary);
      doc.roundedRect(x - 4.5, y + 5, 9, 2, 1).fill(this.STYLES.colors.primary);
    } else if (type === 'correct') {
      doc
        .moveTo(x - 4, y)
        .lineTo(x - 1, y + 3.5)
        .lineTo(x + 5, y - 4)
        .lineWidth(2.2)
        .strokeColor(this.STYLES.colors.success)
        .lineJoin('round')
        .stroke();
    } else if (type === 'accuracy') {
      doc.circle(x - 3.5, y - 3.5, 2.2).fill(this.STYLES.colors.warning);
      doc.circle(x + 3.5, y + 3.5, 2.2).fill(this.STYLES.colors.warning);
      doc
        .moveTo(x + 4, y - 5)
        .lineTo(x - 4, y + 5)
        .lineWidth(1.5)
        .strokeColor(this.STYLES.colors.warning)
        .stroke();
    }
    doc.restore();
  }

  private drawLegendItem(
    doc: PDFKit.PDFDocument,
    x: number,
    y: number,
    text: string,
    color: string,
  ) {
    doc.roundedRect(x, y, 10, 10, 3).fill(color);
    doc
      .fillColor(this.STYLES.colors.textMuted)
      .fontSize(8)
      .font(this.STYLES.fonts.regular)
      .text(text, x + 14, y + 1);
  }

  private renderOptionRow(
    doc: PDFKit.PDFDocument,
    y: number,
    content: string,
    state: {
      isCorrect: boolean;
      isUserChoice: boolean;
      isUnselectedCorrect: boolean;
    },
  ) {
    let rowBg = this.STYLES.colors.bgLight;
    let rowBorder = this.STYLES.colors.borderLight;
    let textC = this.STYLES.colors.textLight;
    let labelText = '';
    let labelBg = '';
    let labelC = '';

    if (state.isCorrect) {
      rowBg = this.STYLES.colors.successPillBg;
      rowBorder = this.STYLES.colors.successPillBorder;
      textC = '#166534';
      labelText = 'CORRECT ANSWER';
      labelBg = this.STYLES.colors.successBg;
      labelC = this.STYLES.colors.successDark;
    } else if (state.isUserChoice) {
      rowBg = '#fff1f2';
      rowBorder = '#fecaca';
      textC = '#991b1b';
      labelText = 'YOUR CHOICE';
      labelBg = this.STYLES.colors.dangerBg;
      labelC = this.STYLES.colors.dangerDark;
    } else if (state.isUnselectedCorrect) {
      // Optional: highlight correct answer even if user didn't pick it
      // For now, keep it subtle or just use normal styling
    }

    doc.roundedRect(80, y, 470, 18, 4).fill(rowBg);
    doc.roundedRect(80, y, 470, 18, 4).stroke(rowBorder);

    const cx = 93;
    const cy = y + 9;

    // Check/Cross icon in radio
    if (state.isCorrect) {
      this.drawCheckMark(doc, cx, cy, '#22c55e');
    } else if (state.isUserChoice) {
      this.drawCrossMark(doc, cx, cy, '#ef4444');
    } else {
      doc.circle(cx, cy, 5).lineWidth(1).stroke('#cbd5e1');
    }

    const isBold = state.isCorrect || state.isUserChoice;
    doc
      .fillColor(textC)
      .fontSize(8)
      .font(isBold ? this.STYLES.fonts.bold : this.STYLES.fonts.regular)
      .text(content, 104, y + 5, { width: 310, lineBreak: false });

    if (labelText) {
      const lW = labelText === 'CORRECT ANSWER' ? 72 : 56;
      this.drawPill(doc, 418, y + 3, lW, 12, {
        text: labelText,
        bgColor: labelBg,
        textColor: labelC,
        fontSize: 5.5,
        borderRadius: 4,
      });
    }
  }

  private drawCheckMark(
    doc: PDFKit.PDFDocument,
    x: number,
    y: number,
    color: string,
  ) {
    doc.circle(x, y, 5).fill(color);
    doc.save();
    doc
      .moveTo(x - 2.5, y)
      .lineTo(x - 0.5, y + 2)
      .lineTo(x + 3, y - 2.5)
      .lineWidth(1.2)
      .strokeColor('#ffffff')
      .stroke();
    doc.restore();
  }

  private drawCrossMark(
    doc: PDFKit.PDFDocument,
    x: number,
    y: number,
    color: string,
  ) {
    doc.circle(x, y, 5).fill(color);
    doc.save();
    doc
      .moveTo(x - 2.5, y - 2.5)
      .lineTo(x + 2.5, y + 2.5)
      .lineWidth(1.2)
      .strokeColor('#ffffff')
      .stroke();
    doc
      .moveTo(x + 2.5, y - 2.5)
      .lineTo(x - 2.5, y + 2.5)
      .lineWidth(1.2)
      .strokeColor('#ffffff')
      .stroke();
    doc.restore();
  }

  private ensureSpace(doc: PDFKit.PDFDocument, space: number) {
    if (doc.y + space > doc.page.height - this.STYLES.layout.margin) {
      doc.addPage();
    }
  }
}
