import { handleChatbotRequest } from '../../../lib/chatbotProxy.js';

export async function POST(request) {
  return handleChatbotRequest(request);
}
