/* eslint-disable @typescript-eslint/no-floating-promises */
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { UserService } from './modules/user/user.service';
import { seedAdmin } from './seeder/admin.seeder';
import { ValidationPipe } from '@nestjs/common';
import { ResponseInterceptor } from './common/interceptors/response.interceptor';
import { AllExceptionsFilter } from './common/filters/all-exceptions.filter';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    rawBody: true,
    bodyParser: true,
  });

  app.enableCors();

  // app.use(
  //   '/api/v1/payment/webhook/stripe',
  //   bodyParser.raw({ type: 'application/json' }),
  // );

  const config = new DocumentBuilder()
    .setTitle('Daymoon Server')
    .setDescription('API description')
    .setVersion('1.0')
    .addServer('/api/v1', 'Global prefix for all routes')
    .addBearerAuth(
      {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        in: 'bearer',
      },
      'access-token',
    )
    .build();

  const documentFactory = SwaggerModule.createDocument(app, config);

  documentFactory.paths = Object.fromEntries(
    Object.entries(documentFactory.paths).map(([path, ops]) => [
      path,
      Object.fromEntries(
        Object.entries(ops).map(([method, op]) => [
          method,
          {
            ...op,
            security: [{ 'access-token': [] }],
          },
        ]),
      ),
    ]),
  );

  // Enable global validation with transformation
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true, // Strip unknown properties
      forbidNonWhitelisted: true, // Throw error for extra properties
      transform: true, // Convert JSON to DTO instances
    }),
  );

  // ✅ enable globally
  app.useGlobalInterceptors(new ResponseInterceptor());

  // Get the UserService from the app context
  const userService = app.get(UserService);

  // Run the admin seeder
  await seedAdmin(userService);
  // This makes all routes start with /api/v1
  app.setGlobalPrefix('api/v1');

  SwaggerModule.setup('/api/v1/docs', app, documentFactory);

  // Apply global exception filter
  app.useGlobalFilters(new AllExceptionsFilter());

  await app.listen(process.env.PORT || 3000, '0.0.0.0', () => {
    console.log(`⚡Server running on port ${process.env.PORT || 3000}`);
  });
}
bootstrap();
