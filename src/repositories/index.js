import UserDAO from '../dao/user.dao.js';
import UserRepository from './UserRepository.js';

const userDao = new UserDAO();

export const userService = new UserRepository(userDao);