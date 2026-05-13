import {
  Controller,
  Get,
  Param,
  Post,
  Body,
  HttpCode,
  HttpStatus,
  Req,
  UseGuards,
  Res,
} from '@nestjs/common';
import { Response } from 'express';
import {
  ApiTags,
  ApiOperation,
  ApiOkResponse,
  ApiCreatedResponse,
  ApiBadRequestResponse,
  ApiUnauthorizedResponse,
  ApiNotFoundResponse,
} from '@nestjs/swagger';
import { QuizzesService } from './quizzes.service';
import { QuizDto } from './dto/quiz.dto';
import { QuizDetailDto } from './dto/quiz-detail.dto';
import { SubmitQuizDto } from './dto/submit-quiz.dto';
import { QuizSubmitResponseDto } from './dto/quiz-submit-response.dto';
import { QuizAttemptDetailsDto } from './dto/quiz-attempt-details.dto';
import { QuizAttemptItemDto } from './dto/quiz-attempt-item.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { AuthenticatedRequest } from '../auth/auth.controller';

@ApiTags('Quizzes')
@Controller('quizzes')
@UseGuards(JwtAuthGuard)
export class QuizzesController {
  constructor(private readonly quizzesService: QuizzesService) {}

  @Get()
  @ApiOperation({ summary: 'Retrieve a list of all available quizzes' })
  @ApiOkResponse({
    description: 'Successfully retrieved list of quizzes.',
    type: [QuizDto],
  })
  @ApiUnauthorizedResponse({
    description: 'Unauthorized. Access token is missing, expired, or invalid.',
  })
  async findAll(): Promise<QuizDto[]> {
    return this.quizzesService.findAll();
  }

  @Get(':id')
  @ApiOperation({
    summary:
      'Retrieve comprehensive details of a specific quiz (safe multiple choice content)',
  })
  @ApiOkResponse({
    description: 'Successfully retrieved quiz details.',
    type: QuizDetailDto,
  })
  @ApiUnauthorizedResponse({
    description: 'Unauthorized. Access token is missing, expired, or invalid.',
  })
  @ApiNotFoundResponse({
    description: 'The requested quiz was not found.',
  })
  async findOne(@Param('id') id: string): Promise<QuizDetailDto> {
    return this.quizzesService.findOne(id);
  }

  @Post(':id/submit')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({
    summary:
      'Submit answers for a specific quiz and receive the saved attempt ID',
  })
  @ApiCreatedResponse({
    description: 'Successfully submitted quiz answers and generated attempt.',
    type: QuizSubmitResponseDto,
  })
  @ApiBadRequestResponse({
    description:
      'Validation failed, unanswered questions, duplicate answers, or option mismatches.',
  })
  @ApiUnauthorizedResponse({
    description: 'Unauthorized. Access token is missing, expired, or invalid.',
  })
  @ApiNotFoundResponse({
    description: 'The requested quiz was not found.',
  })
  async submit(
    @Param('id') id: string,
    @Body() dto: SubmitQuizDto,
    @Req() req: AuthenticatedRequest,
  ): Promise<QuizSubmitResponseDto> {
    return this.quizzesService.submitQuiz(id, req.user.sub, dto);
  }

  @Get(':id/attempts')
  @ApiOperation({
    summary:
      'Retrieve all quiz attempts made by the authenticated user for a specific quiz',
  })
  @ApiOkResponse({
    description: 'Successfully retrieved user attempts for the quiz.',
    type: [QuizAttemptItemDto],
  })
  @ApiUnauthorizedResponse({
    description: 'Unauthorized. Access token is missing, expired, or invalid.',
  })
  @ApiNotFoundResponse({
    description: 'The requested quiz was not found.',
  })
  async findAttempts(
    @Param('id') id: string,
    @Req() req: AuthenticatedRequest,
  ): Promise<QuizAttemptItemDto[]> {
    return this.quizzesService.getAttempts(id, req.user.sub);
  }

  @Get(':quizId/attempts/:attemptId')
  @ApiOperation({
    summary:
      'Retrieve comprehensive details and score breakdown of a specific quiz attempt',
  })
  @ApiOkResponse({
    description: 'Successfully retrieved attempt details.',
    type: QuizAttemptDetailsDto,
  })
  @ApiUnauthorizedResponse({
    description: 'Unauthorized. Access token is missing, expired, or invalid.',
  })
  @ApiNotFoundResponse({
    description: 'The requested quiz or attempt was not found.',
  })
  async findAttempt(
    @Param('quizId') quizId: string,
    @Param('attemptId') attemptId: string,
    @Req() req: AuthenticatedRequest,
  ): Promise<QuizAttemptDetailsDto> {
    return this.quizzesService.getAttemptDetails(
      quizId,
      attemptId,
      req.user.sub,
    );
  }

  @Get(':quizId/attempts/:attemptId/download')
  @ApiOperation({
    summary: 'Download a detailed PDF report of a specific quiz attempt',
  })
  @ApiOkResponse({
    description: 'Successfully generated and downloaded the PDF report.',
  })
  @ApiUnauthorizedResponse({
    description: 'Unauthorized. Access token is missing, expired, or invalid.',
  })
  @ApiNotFoundResponse({
    description: 'The requested quiz or attempt was not found.',
  })
  async downloadAttempt(
    @Param('quizId') quizId: string,
    @Param('attemptId') attemptId: string,
    @Req() req: AuthenticatedRequest,
    @Res() res: Response,
  ): Promise<void> {
    const buffer = await this.quizzesService.generateAttemptPdf(
      quizId,
      attemptId,
      req.user.sub,
    );

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename=quiz-attempt-${attemptId}.pdf`,
    );
    res.setHeader('Content-Length', buffer.length);
    res.end(buffer);
  }
}
