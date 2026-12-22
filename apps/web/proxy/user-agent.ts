import type { NextMiddleware } from './types';
import { isbot } from 'isbot';

export const userAgentMiddleware: NextMiddleware = (request, next) => {
  // parse useragent from request
  const ua = request.headers.get('User-Agent');

  // check if useragent is a bot
  const isBot = isbot(ua);

  // log useragent (flagged if it is a bot)
  if(process.env.NODE_ENV === 'production') {
    console.log('  ' + (isBot ? '(Bot) ' : '') + (ua ?? '-'));
  }

  // append header if UA is a bot
  request.headers.append('x-gw2t-is-bot', isBot ? '1' : '0');

  return next(request);
};
