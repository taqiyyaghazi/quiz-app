import { Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { ConfigService } from '@nestjs/config';
import { AppModule } from './app.module';
import { configureApp } from './app';
import { configConstants } from './config/constants';

async function bootstrap() {
  const logger = new Logger('Bootstrap');

  try {
    const app = await NestFactory.create(AppModule);

    // Resilience: Enable NestJS graceful shutdown hooks
    app.enableShutdownHooks();

    // Configure global middlewares, filters, validation, etc.
    await configureApp(app);

    const configService = app.get(ConfigService);
    const port =
      configService.get<number>(configConstants.port.key) ??
      configConstants.port.default;

    await app.listen(port);

    logger.log(
      `🚀 Quiz App Backend successfully running at http://localhost:${port}`,
    );
    logger.log(
      `📄 Swagger API documentation available at http://localhost:${port}/api/docs`,
    );
  } catch (error) {
    logger.error('❌ Critical error during application bootstrap:', error);
    process.exit(1);
  }
}

bootstrap();
