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
      contentWidth: 495,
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
    const pdfDocument = new PDFDocument({
      margin: this.STYLES.layout.margin,
      size: 'A4',
    });

    return new Promise((resolve, reject) => {
      const buffers: Buffer[] = [];
      pdfDocument.on('data', buffers.push.bind(buffers));
      pdfDocument.on('end', () => resolve(Buffer.concat(buffers)));
      pdfDocument.on('error', reject);

      this.renderHeader(pdfDocument, data);
      this.renderStatCards(pdfDocument, data);
      this.renderCategoryChart(pdfDocument, data);
      this.renderAiInsights(pdfDocument, data);
      this.renderDetailedReview(pdfDocument, data);

      pdfDocument.end();
    });
  }

  private renderHeader(
    pdfDocument: PDFKit.PDFDocument,
    data: QuizAttemptDetailsDto,
  ) {
    const { quizDetail, result } = data;
    const badgeWidth = this.STYLES.layout.badge.width;
    const badgeXPosition = (this.STYLES.layout.pageWidth - badgeWidth) / 2;

    this.drawPill(pdfDocument, badgeXPosition, pdfDocument.y, badgeWidth, 16, {
      text: 'Quiz Result Analysis',
      bgColor: this.STYLES.colors.badgeBg,
      textColor: this.STYLES.colors.secondary,
      fontSize: 7.5,
    });

    pdfDocument.y += this.STYLES.layout.sectionGap;

    pdfDocument
      .fillColor(this.STYLES.colors.text)
      .fontSize(22)
      .font(this.STYLES.fonts.bold)
      .text(quizDetail.title, this.STYLES.layout.margin, pdfDocument.y, {
        align: 'center',
        width: this.STYLES.layout.contentWidth,
      });

    pdfDocument.moveDown(0.4);

    pdfDocument
      .fillColor(this.STYLES.colors.textMuted)
      .fontSize(10)
      .font(this.STYLES.fonts.regular)
      .text(
        'Review your performance and detailed answers below.',
        this.STYLES.layout.margin,
        pdfDocument.y,
        {
          align: 'center',
          width: this.STYLES.layout.contentWidth,
        },
      );

    pdfDocument.moveDown(0.4);

    pdfDocument
      .fillColor(this.STYLES.colors.textLight)
      .fontSize(11)
      .font(this.STYLES.fonts.bold)
      .text(`Name: ${result.userName}`, this.STYLES.layout.margin, pdfDocument.y, {
        align: 'center',
        width: this.STYLES.layout.contentWidth,
      });

    pdfDocument.moveDown(0.5);

    pdfDocument
      .fillColor(this.STYLES.colors.textSlate)
      .fontSize(9)
      .font(this.STYLES.fonts.regular)
      .text(
        `Attempted on ${new Date(result.completedAt).toLocaleString()}`,
        this.STYLES.layout.margin,
        pdfDocument.y,
        {
          align: 'center',
          width: this.STYLES.layout.contentWidth,
        },
      );

    pdfDocument.moveDown(2);
  }

  private renderStatCards(
    pdfDocument: PDFKit.PDFDocument,
    data: QuizAttemptDetailsDto,
  ) {
    const { result, quizDetail } = data;
    const startY = pdfDocument.y;
    const correctCount = result.answers.filter((a) => a.isCorrect).length;
    const totalQuestions = quizDetail.questions.length;
    const accuracy = Math.round((correctCount / totalQuestions) * 100);
    const totalPointsPossible = quizDetail.questions.reduce(
      (acc, q) => acc + q.pointValue,
      0,
    );

    const {
      width: cardWidth,
      height: cardHeight,
      gap: cardGap,
    } = this.STYLES.layout.card;
    const margin = this.STYLES.layout.margin;

    this.drawStatCard(pdfDocument, margin, startY, cardWidth, cardHeight, {
      label: 'TOTAL SCORE',
      value: `${result.totalScore}`,
      subValue: `/ ${totalPointsPossible} pts`,
      iconType: 'score',
      iconBg: this.STYLES.colors.badgeBg,
    });

    this.drawStatCard(
      pdfDocument,
      margin + cardWidth + cardGap,
      startY,
      cardWidth,
      cardHeight,
      {
        label: 'CORRECT ANSWERS',
        value: `${correctCount}`,
        subValue: `/ ${totalQuestions} questions`,
        iconType: 'correct',
        iconBg: this.STYLES.colors.successPillBg,
      },
    );

    const accuracyColor =
      accuracy >= 80
        ? this.STYLES.colors.success
        : accuracy >= 50
          ? this.STYLES.colors.warning
          : this.STYLES.colors.danger;

    this.drawStatCard(
      pdfDocument,
      margin + (cardWidth + cardGap) * 2,
      startY,
      cardWidth,
      cardHeight,
      {
        label: 'ACCURACY',
        value: `${accuracy}%`,
        subValue: result.performanceCategory.toUpperCase(),
        subValueColor: accuracyColor,
        iconType: 'accuracy',
        iconBg: this.STYLES.colors.warningBg,
      },
    );

    pdfDocument.y = startY + cardHeight + 20;
  }

  private renderCategoryChart(
    pdfDocument: PDFKit.PDFDocument,
    data: QuizAttemptDetailsDto,
  ) {
    const { result } = data;
    if (!result.categoryPerformance || result.categoryPerformance.length === 0)
      return;

    this.ensureSpace(pdfDocument, 220);

    pdfDocument.moveDown(1);
    pdfDocument
      .fillColor(this.STYLES.colors.text)
      .fontSize(12)
      .font(this.STYLES.fonts.bold)
      .text(
        'Performance by Category',
        this.STYLES.layout.margin,
        pdfDocument.y,
      );

    const legendY = pdfDocument.y;
    this.drawLegendItem(
      pdfDocument,
      340,
      legendY + 1,
      'Your Score',
      this.STYLES.colors.primary,
    );
    this.drawLegendItem(
      pdfDocument,
      410,
      legendY + 1,
      'Max Possible',
      this.STYLES.colors.border,
    );

    pdfDocument.moveDown(1.4);

    const chartLeft = 70;
    const chartRight = 545;
    const chartWidth = chartRight - chartLeft;
    const chartTop = pdfDocument.y;
    const chartHeight = 170;
    const chartBottom = chartTop + chartHeight;

    const categories = result.categoryPerformance;
    const maxVal = Math.max(...categories.map((c) => c.totalPossibleScore), 1);
    const ySteps = 5;
    const stepVal = Math.ceil(maxVal / ySteps);
    const adjMax = stepVal * ySteps;

    for (let i = 0; i <= ySteps; i++) {
      const value = i * stepVal;
      const lineY = chartBottom - (value / adjMax) * chartHeight;
      pdfDocument
        .moveTo(chartLeft, lineY)
        .lineTo(chartRight, lineY)
        .strokeColor(this.STYLES.colors.borderLight)
        .lineWidth(0.8)
        .stroke();

      pdfDocument
        .fillColor(this.STYLES.colors.textSlate)
        .fontSize(7)
        .font(this.STYLES.fonts.regular)
        .text(`${value}`, 42, lineY - 4, { width: 24, align: 'right' });
    }

    const groupWidth = chartWidth / categories.length;
    const groupPadding = groupWidth * 0.18;
    const groupUsableWidth = groupWidth - groupPadding * 2;
    const singleBarWidth = groupUsableWidth / 2 - 2;

    categories.forEach((category, i) => {
      const groupX = chartLeft + i * groupWidth + groupPadding;

      const maxBarHeight = (category.totalPossibleScore / adjMax) * chartHeight;
      if (maxBarHeight > 0) {
        pdfDocument
          .roundedRect(
            groupX + singleBarWidth + 3,
            chartBottom - maxBarHeight,
            singleBarWidth,
            maxBarHeight,
            2,
          )
          .fill(this.STYLES.colors.border);
      }

      const scoreBarHeight = (category.score / adjMax) * chartHeight;
      if (scoreBarHeight > 0) {
        pdfDocument
          .roundedRect(
            groupX,
            chartBottom - scoreBarHeight,
            singleBarWidth,
            scoreBarHeight,
            2,
          )
          .fill(this.STYLES.colors.primary);
      }

      pdfDocument
        .fillColor(this.STYLES.colors.textMuted)
        .fontSize(6.5)
        .text(
          category.categoryName,
          chartLeft + i * groupWidth + 2,
          chartBottom + 6,
          {
            width: groupWidth - 4,
            align: 'center',
            lineBreak: false,
          },
        );
    });

    pdfDocument
      .moveTo(chartLeft, chartBottom)
      .lineTo(chartRight, chartBottom)
      .strokeColor(this.STYLES.colors.border)
      .lineWidth(1)
      .stroke();

    pdfDocument.y = chartBottom + 28;
  }

  private renderAiInsights(
    pdfDocument: PDFKit.PDFDocument,
    data: QuizAttemptDetailsDto,
  ) {
    const { result } = data;
    if (!result.aiInsights || result.aiInsights.length === 0) return;

    this.ensureSpace(pdfDocument, 120);
    pdfDocument.moveDown(1);
    pdfDocument
      .fillColor(this.STYLES.colors.text)
      .fontSize(12)
      .font(this.STYLES.fonts.bold)
      .text(
        'AI Personalized Insights',
        this.STYLES.layout.margin,
        pdfDocument.y,
      );
    pdfDocument.moveDown(0.8);

    const paletteMap = {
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
      const palette = paletteMap[insight.type ?? ''] ?? {
        bg: this.STYLES.colors.bgLight,
        border: this.STYLES.colors.border,
        title: this.STYLES.colors.text,
        text: this.STYLES.colors.textLight,
        accent: this.STYLES.colors.primary,
      };

      pdfDocument.font(this.STYLES.fonts.bold).fontSize(10);
      const titleHeight = pdfDocument.heightOfString(insight.title, {
        width: 440,
      });
      pdfDocument.font(this.STYLES.fonts.regular).fontSize(9);
      const contentHeight = pdfDocument.heightOfString(insight.content, {
        width: 440,
      });
      const cardHeight = titleHeight + contentHeight + 32;

      this.ensureSpace(pdfDocument, cardHeight + 10);
      const itemY = pdfDocument.y;

      pdfDocument
        .roundedRect(
          this.STYLES.layout.margin,
          itemY,
          this.STYLES.layout.contentWidth,
          cardHeight,
          8,
        )
        .fillAndStroke(palette.bg, palette.border);
      pdfDocument
        .rect(this.STYLES.layout.margin, itemY + 8, 4, cardHeight - 16)
        .fill(palette.accent);

      pdfDocument
        .fillColor(palette.title)
        .font(this.STYLES.fonts.bold)
        .fontSize(10)
        .text(insight.title, this.STYLES.layout.margin + 18, itemY + 12, {
          width: 440,
        });

      pdfDocument
        .fillColor(palette.text)
        .font(this.STYLES.fonts.regular)
        .fontSize(9)
        .text(insight.content, 68, itemY + 12 + titleHeight + 4, {
          width: 440,
        });

      pdfDocument.y = itemY + cardHeight + 8;
    });
  }

  private renderDetailedReview(
    pdfDocument: PDFKit.PDFDocument,
    data: QuizAttemptDetailsDto,
  ) {
    const { result, quizDetail } = data;

    this.ensureSpace(pdfDocument, 150);
    pdfDocument.moveDown(1);

    const reviewHeaderY = pdfDocument.y;
    pdfDocument
      .roundedRect(
        this.STYLES.layout.margin,
        reviewHeaderY,
        this.STYLES.layout.contentWidth,
        34,
        8,
      )
      .fill(this.STYLES.colors.bgLight);
    pdfDocument
      .fillColor(this.STYLES.colors.text)
      .fontSize(12)
      .font(this.STYLES.fonts.bold)
      .text(
        'Detailed Review',
        this.STYLES.layout.margin + 18,
        reviewHeaderY + 10,
      );

    pdfDocument.y = reviewHeaderY + 46;

    quizDetail.questions.forEach((q, index) => {
      const userAnswer = result.answers.find((a) => a.questionId === q.id);
      const isCorrect = !!userAnswer?.isCorrect;
      const earnedPts = isCorrect ? q.pointValue : 0;

      pdfDocument.font(this.STYLES.fonts.bold).fontSize(10);
      const questionTextHeight = pdfDocument.heightOfString(q.content, {
        width: 380,
      });
      const estimatedHeight = questionTextHeight + q.options.length * 24 + 70;
      this.ensureSpace(pdfDocument, estimatedHeight);

      const cardY = pdfDocument.y;

      const questionBadgeBg = isCorrect
        ? this.STYLES.colors.successBg
        : this.STYLES.colors.dangerBg;
      const questionBadgeColor = isCorrect
        ? this.STYLES.colors.successDark
        : this.STYLES.colors.dangerDark;

      pdfDocument
        .roundedRect(this.STYLES.layout.margin, cardY, 22, 22, 4)
        .fill(questionBadgeBg);
      pdfDocument
        .fillColor(questionBadgeColor)
        .fontSize(9)
        .font(this.STYLES.fonts.bold)
        .text(`${index + 1}`, this.STYLES.layout.margin, cardY + 6, {
          width: 22,
          align: 'center',
        });

      pdfDocument
        .fillColor(this.STYLES.colors.text)
        .fontSize(10)
        .text(q.content, 80, cardY + 5, { width: 380 });

      const pillY = cardY + 6 + questionTextHeight + 4;
      const pillText = isCorrect ? 'CORRECT' : 'INCORRECT';
      this.drawPill(pdfDocument, 80, pillY, isCorrect ? 50 : 62, 14, {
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

      pdfDocument
        .fillColor(this.STYLES.colors.textSlate)
        .fontSize(7)
        .font(this.STYLES.fonts.bold)
        .text(`${earnedPts} / ${q.pointValue} pts`, 460, pillY + 3, {
          width: 90,
          align: 'right',
        });

      let optY = pillY + 22;
      q.options.forEach((opt) => {
        const isSelected = userAnswer?.optionId === opt.id;
        const isActualCorrect = userAnswer?.correctOptionId === opt.id;

        this.renderOptionRow(pdfDocument, optY, opt.content, {
          isCorrect: isActualCorrect && isCorrect,
          isUserChoice: isSelected && !isCorrect,
          isUnselectedCorrect: isActualCorrect && !isCorrect,
        });

        optY += 22;
      });

      pdfDocument.y = optY + 10;
      pdfDocument
        .moveTo(this.STYLES.layout.margin, pdfDocument.y)
        .lineTo(
          this.STYLES.layout.pageWidth - this.STYLES.layout.margin,
          pdfDocument.y,
        )
        .strokeColor(this.STYLES.colors.borderLight)
        .lineWidth(0.5)
        .stroke();
      pdfDocument.y += 12;
    });
  }

  private drawPill(
    pdfDocument: PDFKit.PDFDocument,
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
    pdfDocument.roundedRect(x, y, width, height, radius).fill(options.bgColor);
    if (options.borderColor) {
      pdfDocument
        .roundedRect(x, y, width, height, radius)
        .stroke(options.borderColor);
    }

    pdfDocument
      .fillColor(options.textColor)
      .fontSize(options.fontSize)
      .font(this.STYLES.fonts.bold)
      .text(options.text, x, y + (height / 2 - options.fontSize / 2), {
        width,
        align: 'center',
      });
  }

  private drawStatCard(
    pdfDocument: PDFKit.PDFDocument,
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
    pdfDocument
      .roundedRect(x, y, w, h, 10)
      .fillAndStroke('#ffffff', this.STYLES.colors.border);

    pdfDocument.roundedRect(x + 12, y + 13, 22, 22, 6).fill(options.iconBg);
    this.drawIcon(pdfDocument, options.iconType, x + 23, y + 24);

    pdfDocument
      .fillColor(this.STYLES.colors.textSlate)
      .fontSize(7)
      .font(this.STYLES.fonts.bold)
      .text(options.label, x + 41, y + 14);

    pdfDocument
      .fillColor(this.STYLES.colors.text)
      .fontSize(20)
      .font(this.STYLES.fonts.bold)
      .text(options.value, x + 41, y + 26);

    pdfDocument
      .fillColor(options.subValueColor ?? this.STYLES.colors.textSlate)
      .fontSize(8)
      .font(this.STYLES.fonts.regular)
      .text(options.subValue, x + 41, y + 50);
  }

  private drawIcon(
    pdfDocument: PDFKit.PDFDocument,
    type: 'score' | 'correct' | 'accuracy',
    x: number,
    y: number,
  ) {
    pdfDocument.save();
    if (type === 'score') {
      pdfDocument
        .roundedRect(x - 5, y - 6, 10, 8, 2)
        .fill(this.STYLES.colors.primary);
      pdfDocument.rect(x - 1.5, y + 2, 3, 3).fill(this.STYLES.colors.primary);
      pdfDocument
        .roundedRect(x - 4.5, y + 5, 9, 2, 1)
        .fill(this.STYLES.colors.primary);
    } else if (type === 'correct') {
      pdfDocument
        .moveTo(x - 4, y)
        .lineTo(x - 1, y + 3.5)
        .lineTo(x + 5, y - 4)
        .lineWidth(2.2)
        .strokeColor(this.STYLES.colors.success)
        .lineJoin('round')
        .stroke();
    } else if (type === 'accuracy') {
      pdfDocument
        .circle(x - 3.5, y - 3.5, 2.2)
        .fill(this.STYLES.colors.warning);
      pdfDocument
        .circle(x + 3.5, y + 3.5, 2.2)
        .fill(this.STYLES.colors.warning);
      pdfDocument
        .moveTo(x + 4, y - 5)
        .lineTo(x - 4, y + 5)
        .lineWidth(1.5)
        .strokeColor(this.STYLES.colors.warning)
        .stroke();
    }
    pdfDocument.restore();
  }

  private drawLegendItem(
    pdfDocument: PDFKit.PDFDocument,
    x: number,
    y: number,
    text: string,
    color: string,
  ) {
    pdfDocument.roundedRect(x, y, 10, 10, 3).fill(color);
    pdfDocument
      .fillColor(this.STYLES.colors.textMuted)
      .fontSize(8)
      .font(this.STYLES.fonts.regular)
      .text(text, x + 14, y + 1);
  }

  private renderOptionRow(
    pdfDocument: PDFKit.PDFDocument,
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
    }

    pdfDocument.roundedRect(80, y, 470, 18, 4).fill(rowBg);
    pdfDocument.roundedRect(80, y, 470, 18, 4).stroke(rowBorder);

    const cx = 93;
    const cy = y + 9;

    if (state.isCorrect) {
      this.drawCheckMark(pdfDocument, cx, cy, '#22c55e');
    } else if (state.isUserChoice) {
      this.drawCrossMark(pdfDocument, cx, cy, '#ef4444');
    } else {
      pdfDocument.circle(cx, cy, 5).lineWidth(1).stroke('#cbd5e1');
    }

    const isBold = state.isCorrect || state.isUserChoice;
    pdfDocument
      .fillColor(textC)
      .fontSize(8)
      .font(isBold ? this.STYLES.fonts.bold : this.STYLES.fonts.regular)
      .text(content, 104, y + 5, { width: 310, lineBreak: false });

    if (labelText) {
      const labelWidth = labelText === 'CORRECT ANSWER' ? 72 : 56;
      this.drawPill(pdfDocument, 418, y + 3, labelWidth, 12, {
        text: labelText,
        bgColor: labelBg,
        textColor: labelC,
        fontSize: 5.5,
        borderRadius: 4,
      });
    }
  }

  private drawCheckMark(
    pdfDocument: PDFKit.PDFDocument,
    x: number,
    y: number,
    color: string,
  ) {
    pdfDocument.circle(x, y, 5).fill(color);
    pdfDocument.save();
    pdfDocument
      .moveTo(x - 2.5, y)
      .lineTo(x - 0.5, y + 2)
      .lineTo(x + 3, y - 2.5)
      .lineWidth(1.2)
      .strokeColor('#ffffff')
      .stroke();
    pdfDocument.restore();
  }

  private drawCrossMark(
    pdfDocument: PDFKit.PDFDocument,
    x: number,
    y: number,
    color: string,
  ) {
    pdfDocument.circle(x, y, 5).fill(color);
    pdfDocument.save();
    pdfDocument
      .moveTo(x - 2.5, y - 2.5)
      .lineTo(x + 2.5, y + 2.5)
      .lineWidth(1.2)
      .strokeColor('#ffffff')
      .stroke();
    pdfDocument
      .moveTo(x + 2.5, y - 2.5)
      .lineTo(x - 2.5, y + 2.5)
      .lineWidth(1.2)
      .strokeColor('#ffffff')
      .stroke();
    pdfDocument.restore();
  }

  private ensureSpace(pdfDocument: PDFKit.PDFDocument, space: number) {
    if (
      pdfDocument.y + space >
      pdfDocument.page.height - this.STYLES.layout.margin
    ) {
      pdfDocument.addPage();
    }
  }
}
