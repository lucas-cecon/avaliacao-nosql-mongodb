import { Request, Response } from 'express';
import { Category } from '../models/category.model';

export async function list(_req: Request, res: Response): Promise<void> {
  res.json(await Category.find().sort({ nome: 1 }));
}
