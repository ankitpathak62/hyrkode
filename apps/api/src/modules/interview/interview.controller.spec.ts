import { BadGatewayException, BadRequestException, ServiceUnavailableException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { RedisService } from '../../infrastructure/redis/redis.service';
import { InterviewController } from './interview.controller';

const input = {
  role: 'Architect', company: 'Studio', language: 'en-IN', level: 'Senior', count: 3,
  resume: 'Built a school. Email a@example.com, phone +91 1234567890',
  history: [{ question: 'Which constraints mattered?', answer: 'A short construction window.' }],
};

function interview(key = 'unit-test-only', calls = 1) {
  const multi = {
    incr: jest.fn().mockReturnThis(), expire: jest.fn().mockReturnThis(),
    exec: async () => [[null, calls], [null, 1]],
  };
  return new InterviewController(new ConfigService({
    INTERVIEW_API_KEY: key, INTERVIEW_API_URL: 'https://example.org/api/chat/completions',
    INTERVIEW_MODEL: 'demo',
  }), { getClient: () => ({ multi: () => multi }) } as unknown as RedisService);
}

function provider(data: unknown) {
  return jest.spyOn(global, 'fetch').mockResolvedValue(Response.json({
    choices: [{ message: { content: JSON.stringify(data) } }],
  }));
}

afterEach(() => jest.restoreAllMocks());

it('stays offline with no key and rejects invalid or over-quota requests before sending', async () => {
  const fetch = provider({});
  await expect(interview('').turn(input, 'test')).rejects.toThrow(ServiceUnavailableException);
  await expect(interview().turn({ ...input, resume: 'r'.repeat(6001) }, 'test')).rejects.toThrow(BadRequestException);
  await expect(interview('test', 13).turn(input, 'test')).rejects.toMatchObject({ status: 429 });
  expect(fetch).not.toHaveBeenCalled();
});

it('sends context and interviewer instructions without publishing the key or common contact details', async () => {
  const data = { question: 'How did you manage the schedule?' };
  const fetch = provider(data);
  const api = interview();
  expect(JSON.stringify(api.status())).not.toContain('unit-test-only');
  await expect(api.turn(input, 'test')).resolves.toEqual({ data });
  const body = String(fetch.mock.calls[0]?.[1]?.body);
  expect(body).toContain('20 years');
  expect(body).toContain('construction window');
  expect(body).not.toMatch(/a@example|1234567890|unit-test-only/);
});

it('rejects repeats, unexpected output, and returns a structured review after the last answer', async () => {
  provider({ question: input.history[0]!.question });
  await expect(interview().turn(input, 'test')).rejects.toThrow(BadGatewayException);
  provider({ extra: 'private' });
  await expect(interview().turn(input, 'test')).rejects.toThrow(BadGatewayException);
  const data = { observations: ['Mentions a schedule'], nextSteps: ['Include a date'] };
  provider(data);
  await expect(interview().turn({ ...input, history: Array(3).fill(input.history[0]) }, 'test')).resolves.toEqual({ data });
});
