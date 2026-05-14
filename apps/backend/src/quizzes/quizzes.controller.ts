import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiCreatedResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { Response } from 'express';
import { AuthenticatedRequest } from '../auth/auth.controller';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { QuizAttemptDetailsDto } from './dto/quiz-attempt-details.dto';
import { QuizAttemptsResponseDto } from './dto/quiz-attempts-response.dto';
import { QuizDetailDto } from './dto/quiz-detail.dto';
import { QuizSubmitResponseDto } from './dto/quiz-submit-response.dto';
import { QuizDto } from './dto/quiz.dto';
import { SubmitQuizDto } from './dto/submit-quiz.dto';
import { QuizzesService } from './quizzes.service';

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
    type: QuizAttemptsResponseDto,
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
  ): Promise<QuizAttemptsResponseDto> {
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
