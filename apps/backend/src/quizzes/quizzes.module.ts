import { Module } from '@nestjs/common';
import { QuizzesController } from './quizzes.controller';
import { QuizzesService } from './quizzes.service';
import { AiService } from './ai.service';
import { PdfService } from './pdf.service';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [AuthModule],
  controllers: [QuizzesController],
  providers: [QuizzesService, AiService, PdfService],
  exports: [QuizzesService],
})
export class QuizzesModule {}
