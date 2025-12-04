import fastifyFactory from 'fastify';
import {type Cradle, diContainerClassic, fastifyAwilixPlugin} from '@fastify/awilix';
import {asValue, type AwilixContainer} from 'awilix';
import {buildContainer as buildUserContainer, Username} from './userModule.ts';
import {buildContainer as buildDbContainer} from "./dbModule.ts";

const fastify = fastifyFactory({ logger: true });

fastify.register(fastifyAwilixPlugin, {
  disposeOnResponse: true,
  disposeOnClose: true,
  container: createContainers(buildUserContainer, buildDbContainer),
});

function createContainers(...buildContainers: ((container: AwilixContainer<Cradle>)=>AwilixContainer<Cradle>)[]) {
  let container = diContainerClassic;
  for (const buildContainer of buildContainers) {
    container = buildContainer(container);
  }
  return container;
}

fastify.addHook('onRequest', async (request, reply) => {
  const usernameHeader = request.headers['x-username'];
  const username = (Array.isArray(usernameHeader) ? usernameHeader[0] : usernameHeader) || 'anonymous';

  request.diScope.register({
    username: asValue(new Username(username)),
  });
});

fastify.addHook('onRequest', async (request, reply) => {
  request.diScope.register({
    martinAndStuart: asValue("Hello from Martin and Stuart"),
  });
});

declare module '@fastify/awilix' {
  interface RequestCradle {
    martinAndStuart: string;
  }
}

fastify.get('/', async (request, reply) => {
  const { userRepository, userService, dbPool, user, username, martinAndStuart } = request.diScope.cradle;

  const message = await userRepository.getGreeting(user);

  const userServiceMessage = await userService.greetUser(user);
  return {
    message,
    userServiceMessage,
    user,
    username,
    martinAndStuart,
    dbPoolId: dbPool.id,
  };
});

const start = async () => {
  try {
    await fastify.listen({ port: 3000, host: '0.0.0.0' });
    fastify.log.info('Server listening on http://0.0.0.0:3000');
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
  }
};

start();
