import {type Cradle} from '@fastify/awilix';
import {asClass, asFunction, type AwilixContainer, Lifetime} from 'awilix';
import {type DbPool} from "./dbModule.ts";


export interface User {
  username: Username;
}

export interface UserRepository {
  getGreeting: (user: User) => Promise<string>;
}



function createUser( username: Username) : User {
  return { username };
}

function createUserRepository(dbPool: DbPool): UserRepository {
  const id = `user-repo-${Math.random().toString(36).slice(2)}`;

  return {
    async getGreeting(user: User): Promise<string> {
      // Pretend to use the dbPool for something
      await dbPool.query('SELECT 1');
      return `Hello, ${user.username.username}. ${id}. Using DB Pool: ${dbPool.id}`;
    },
  };
}

export class Username {
  username: string
  constructor(username: string) {
    this.username = username;
  }
}

export class UserService {
  private userRepository: UserRepository;
  constructor(userRepository: UserRepository) {
    this.userRepository = userRepository;
  }

  async greetUser(user: User): Promise<string> {
    return "Hello from UserService";  }
}

export function buildContainer(container: AwilixContainer<Cradle>): AwilixContainer<Cradle> {
  container.register({
    userRepository: asFunction(createUserRepository, { lifetime: Lifetime.SINGLETON }),
    user: asFunction(createUser, { lifetime: Lifetime.SCOPED }),
    userService: asClass(UserService, { lifetime: Lifetime.SCOPED}),
  });

  return container;
}

declare module '@fastify/awilix' {
  interface RequestCradle {
    userRepository: UserRepository;
    userService: UserService;
    username: Username;
    user: User;
  }
}

