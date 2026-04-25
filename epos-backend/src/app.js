import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import morgan from 'morgan';

import env from './config/env.js';
import { API_MESSAGES, HTTP_STATUS } from './config/constants.js';
import errorMiddleware from './middlewares/error.middleware.js';
import notFoundMiddleware from './middlewares/notFound.middleware.js';
import routes from './routes/index.js';
import sendResponse from './utils/apiResponse.js';

const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true, limit: '10kb' }));
app.use(morgan(env.nodeEnv === 'production' ? 'combined' : 'dev'));

app.get('/', (_request, response) => {
  return sendResponse(response, {
    statusCode: HTTP_STATUS.OK,
    message: API_MESSAGES.SERVER_RUNNING,
  });
});

app.get('/api/health', (_request, response) => {
  return sendResponse(response, {
    statusCode: HTTP_STATUS.OK,
    message: API_MESSAGES.SERVICE_HEALTHY,
    data: {
      environment: env.nodeEnv,
      timestamp: new Date().toISOString(),
    },
  });
});

app.use('/api', routes);

app.use(notFoundMiddleware);
app.use(errorMiddleware);

export default app;
