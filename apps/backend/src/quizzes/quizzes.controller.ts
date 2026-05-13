import { Controller, Get, UseGuards } from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiOkResponse,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { QuizzesService } from './quizzes.service';
import { QuizDto } from './dto/quiz.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('Quizzes')
@Controller('quizzes')
export class QuizzesController {
  constructor(private readonly quizzesService: QuizzesService) {}

  @Get()
  @UseGuards(JwtAuthGuard)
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
}
