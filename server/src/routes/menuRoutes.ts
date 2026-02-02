import { Router } from 'express';
import prisma from '../prisma/client';
import { authenticateToken, authorizeRole } from '../middleware/authMiddleware';

const router = Router();

// Public route to get menu (for QR ordering)
router.get('/public', async (req, res) => {
    try {
        const categories = await prisma.category.findMany({
            include: {
                items: {
                    where: { isAvailable: true }
                }
            }
        });
        res.json(categories);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to fetch menu' });
    }
});

// Admin routes for menu management
router.use(authenticateToken, authorizeRole(['SUPERADMIN', 'ADMIN', 'RECEPTIONIST', 'WAITER']));

// Category CRUD
router.get('/categories', async (req, res) => {
    try {
        const categories = await prisma.category.findMany({
            include: { items: true }
        });
        res.json(categories);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch categories' });
    }
});

router.post('/categories', async (req, res) => {
    try {
        const { name } = req.body;
        const category = await prisma.category.create({ data: { name } });
        res.status(201).json(category);
    } catch (error) {
        res.status(500).json({ error: 'Failed to create category' });
    }
});

router.put('/categories/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { name } = req.body;
        const category = await prisma.category.update({
            where: { id: parseInt(id) },
            data: { name }
        });
        res.json(category);
    } catch (error) {
        res.status(500).json({ error: 'Failed to update category' });
    }
});

router.delete('/categories/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const categoryId = parseInt(id);

        // Check if items exist in this category
        const itemCount = await prisma.menuItem.count({ where: { categoryId } });
        if (itemCount > 0) {
            return res.status(400).json({ error: 'Cannot delete category containing active menu items. Relocate items first.' });
        }

        await prisma.category.delete({ where: { id: categoryId } });
        res.json({ message: 'Category deleted' });
    } catch (error) {
        res.status(500).json({ error: 'System error during category termination.' });
    }
});

// MenuItem CRUD
router.get('/items', async (req, res) => {
    try {
        const items = await prisma.menuItem.findMany({
            include: { category: true }
        });
        res.json(items);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch menu items' });
    }
});

router.post('/items', async (req, res) => {
    try {
        const { name, description, price, categoryId, isAvailable, image, stock } = req.body;
        const item = await prisma.menuItem.create({
            data: {
                name,
                description,
                price: parseFloat(price),
                categoryId: parseInt(categoryId),
                isAvailable: isAvailable !== undefined ? isAvailable : true,
                image,
                stock: stock ? parseInt(stock) : 0
            }
        });
        res.status(201).json(item);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to create menu item' });
    }
});

router.put('/items/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { name, description, price, categoryId, isAvailable, image, stock } = req.body;
        const item = await prisma.menuItem.update({
            where: { id: parseInt(id) },
            data: {
                name,
                description,
                price: price ? parseFloat(price) : undefined,
                categoryId: categoryId ? parseInt(categoryId) : undefined,
                isAvailable,
                image,
                stock: stock !== undefined ? parseInt(stock) : undefined
            }
        });
        res.json(item);
    } catch (error) {
        res.status(500).json({ error: 'Failed to update menu item' });
    }
});

router.delete('/items/:id', async (req, res) => {
    try {
        const { id } = req.params;
        await prisma.menuItem.delete({ where: { id: parseInt(id) } });
        res.json({ message: 'Menu item deleted' });
    } catch (error) {
        res.status(500).json({ error: 'Failed to delete menu item' });
    }
});

export default router;
