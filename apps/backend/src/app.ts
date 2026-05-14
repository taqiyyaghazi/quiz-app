import { INestApplication, ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import { GlobalExceptionFilter } from './common/filters/global-exception.filter';
import { TransformInterceptor } from './common/interceptors/transform.interceptor';
import { LoggingInterceptor } from './common/interceptors/logging.interceptor';
import { configConstants } from './common/config/constants';
import { Environment } from './common/config/env.validation';

export async function configureApp(
  app: INestApplication,
): Promise<INestApplication> {
  const configService = app.get(ConfigService);
  const nodeEnv =
    configService.get<string>(configConstants.nodeEnv.key) ??
    Environment.Development;

  app.use(helmet());

  const frontendUrlRaw =
    configService.get<string>(configConstants.frontendUrl.key) ??
    configConstants.frontendUrl.default;
  const allowedOrigins = frontendUrlRaw.includes(',')
    ? frontendUrlRaw.split(',').map((url) => url.trim())
    : frontendUrlRaw;

  app.enableCors({
    origin: allowedOrigins,
    credentials: true,
  });

  app.useGlobalFilters(new GlobalExceptionFilter());
  app.useGlobalInterceptors(
    new LoggingInterceptor(),
    new TransformInterceptor(),
  );
  app.useGlobalPipes(new ValidationPipe({ transform: true, whitelist: true }));
  app.use(cookieParser());

  if (nodeEnv !== Environment.Production) {
    const swaggerConfig = new DocumentBuilder()
      .setTitle('Quiz App API')
      .setDescription('Dokumentasi API untuk Quiz App Backend')
      .setVersion('1.0')
      .addBearerAuth()
      .build();
    const document = SwaggerModule.createDocument(app, swaggerConfig);
    SwaggerModule.setup('api/docs', app, document);
  }

  return app;
}
