const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../config/db');

exports.register = async (req, res) => {
    try {
        const { name, email, password, role } = req.body;

        // Basic validation
        if (!name || !email || !password) {
            return res.status(400).json({ message: 'Name, email, and password are required' });
        }

        // Check if user exists
        const [existingUsers] = await db.execute('SELECT id FROM users WHERE email = ?', [email]);
        if (existingUsers.length > 0) {
            return res.status(400).json({ message: 'Email already in use' });
        }

        // Role security: default to 'client'. 
        // Only existing admins can register 'waiter' or 'admin'.
        let userRole = 'client';
        if (role && role !== 'client') {
            const token = req.headers.authorization?.split(' ')[1];
            if (!token) {
                return res.status(403).json({ message: 'No se permite registrar empleados sin autorización' });
            }
            try {
                const decoded = jwt.verify(token, process.env.JWT_SECRET);
                if (decoded.role !== 'admin') {
                    return res.status(403).json({ message: 'Solo los administradores pueden registrar empleados' });
                }
                userRole = role;
            } catch (err) {
                return res.status(401).json({ message: 'Token inválido o expirado' });
            }
        }

        // Hash password
        const password_hash = await bcrypt.hash(password, 10);

        // Insert new user
        const [result] = await db.execute(
            'INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)',
            [name, email, password_hash, userRole]
        );

        res.status(201).json({ message: 'User registered successfully', userId: result.insertId });
    } catch (error) {
        console.error('Registration error:', error);
        res.status(500).json({ message: 'Error registering user' });
    }
};

exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ message: 'Email and password are required' });
        }

        // Find user
        const [users] = await db.execute('SELECT * FROM users WHERE email = ?', [email]);
        if (users.length === 0) {
            return res.status(401).json({ message: 'Invalid credentials' });
        }

        const user = users[0];

        // Check password
        const isMatch = await bcrypt.compare(password, user.password_hash);
        if (!isMatch) {
            return res.status(401).json({ message: 'Invalid credentials' });
        }

        // Generate JWT
        const token = jwt.sign(
            { id: user.id, role: user.role, name: user.name },
            process.env.JWT_SECRET,
            { expiresIn: '24h' }
        );

        res.json({
            message: 'Login successful',
            token,
            user: { id: user.id, name: user.name, email: user.email, role: user.role }
        });
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ message: 'Error logging in' });
    }
};

exports.getAllUsers = async (req, res) => {
    try {
        const [users] = await db.execute('SELECT id, name, email, role, created_at FROM users ORDER BY role, name');
        res.json(users);
    } catch (error) {
        res.status(500).json({ message: 'Error al obtener usuarios' });
    }
};

exports.updateUser = async (req, res) => {
    try {
        const { name, email, password, role } = req.body;
        const userId = req.params.id;

        let query = 'UPDATE users SET name = ?, email = ?, role = ? WHERE id = ?';
        let params = [name, email, role, userId];

        if (password) {
            const password_hash = await bcrypt.hash(password, 10);
            query = 'UPDATE users SET name = ?, email = ?, role = ?, password_hash = ? WHERE id = ?';
            params = [name, email, role, password_hash, userId];
        }

        await db.execute(query, params);
        res.json({ message: 'Usuario actualizado exitosamente' });
    } catch (error) {
        console.error('Update user error:', error);
        res.status(500).json({ message: 'Error al actualizar usuario' });
    }
};

exports.deleteUser = async (req, res) => {
    try {
        const userId = req.params.id;
        // Impedir que un admin se borre a sí mismo para evitar quedarse sin acceso
        if (userId == req.user.id) {
            return res.status(400).json({ message: 'No puedes eliminar tu propio usuario' });
        }

        await db.execute('DELETE FROM users WHERE id = ?', [userId]);
        res.json({ message: 'Usuario eliminado exitosamente' });
    } catch (error) {
        res.status(500).json({ message: 'Error al eliminar usuario' });
    }
};
