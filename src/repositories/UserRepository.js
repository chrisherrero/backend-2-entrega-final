import UserDTO from '../dto/user.dto.js';

export default class UserRepository {
    constructor(dao) {
        this.dao = dao;
    }

    async getUserCurrent(id) {
        const user = await this.dao.getById(id);
        if (!user) return null;
        
        return new UserDTO(user);
    }
}