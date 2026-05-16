import './polyfill-fetch';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import { exceptionFactory } from './validation';
import cookieParser from 'cookie-parser';

const corsOptions = {
    origin: [
        'http://localhost:3000',
        'http://localhost:3333',
        'https://ecommerce-tunisia-green.vercel.app',
        'https://ecommerce-green.sanity.studio/',
    ], // List allowed origins
    allowedMethods: ['GET', 'POST', 'PUT', 'DELETE'], // List allowed methods
    allowedHeaders: ['Content-Type', 'Authorization'], // List allowed headers
    credentials: true, // Set to true if your API uses cookies or authorization headers
};

// const whitelist = [
//     'http://localhost:3000',
//     'http://localhost:3001',
//     'http://localhost:3002',
//     'http://localhost:8000',
//     'http://127.0.0.1:3000',
//     'http://127.0.0.1:3001',
//     'http://127.0.0.1:3002',
//     'http://10.0.2.2:3000',
//     'http://localhost:3001/',
// ];

// const allowedOrigins = [
//     'capacitor://localhost',
//     'ionic://localhost',
//     'http://localhost',
//     'http://localhost:8080',
//     'http://localhost:8100',
//     'http://localhost:3001',
// ];

// // Reflect the origin if it's in the allowed list or not defined (cURL, Postman, etc.)
// const corsOptions = {
//     origin: (origin, callback) => {
//         if (allowedOrigins.includes(origin) || !origin) {
//             callback(null, true);
//         } else {
//             callback(new Error('Origin not allowed by CORS'));
//         }
//     },
// };

async function bootstrap() {
    const app = await NestFactory.create(AppModule, { cors: corsOptions });
    // const app = await NestFactory.create(AppModule);
    // const app = await NestFactory.create(AppModule, {
    //     cors: true,
    // });
    // const options = {
    //     // origin: '*',
    //     origin: true,
    //     methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
    //     preflightContinue: false,
    //     optionsSuccessStatus: 204,
    //     credentials: true,
    //     allowedHeaders: 'Content-Type, Accept',
    // };
    // const options = {
    //     origin: '*',
    //     // origin: true,
    //     methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
    //     // preflightContinue: false,
    //     // optionsSuccessStatus: 204,
    //     credentials: true,
    //     allowedHeaders: 'Content-Type, Accept',
    // };

    // VALIDATION
    app.useGlobalPipes(new ValidationPipe({ exceptionFactory }));

    // MIDDLWARE
    // app.enableCors({ ...corsOptions });
    // app.enableCors(options);
    app.use(cookieParser());
    // app.enableCors({
    // methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS', 'HEAD'],
    // origin: function (origin, callback) {
    //     if (!origin) {
    //         callback(null, true);
    //         return;
    //     }
    //     if (
    //         whitelist.includes(origin) || // Checks your whitelist
    //         !!origin.match(/yourdomain\.com$/) // Overall check for your domain
    //     ) {
    //         console.log('allowed cors for:', origin);
    //         callback(null, true);
    //     } else {
    //         console.log('blocked cors for:', origin);
    //         // callback(new ImATeapotException('Not allowed by CORS'), false);
    //     }
    // },
    // });

    await app.listen(process.env.PORT);
}
bootstrap();
