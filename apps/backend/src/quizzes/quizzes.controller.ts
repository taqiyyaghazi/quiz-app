import { Controller, Get, Param, UseGuards } from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiOkResponse,
  ApiUnauthorizedResponse,
  ApiNotFoundResponse,
} from '@nestjs/swagger';
import { QuizzesService } from './quizzes.service';
import { QuizDto } from './dto/quiz.dto';
import { QuizDetailDto } from './dto/quiz-detail.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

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
}
