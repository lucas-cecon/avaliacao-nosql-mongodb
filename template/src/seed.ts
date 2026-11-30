import mongoose from 'mongoose';
import { env } from './config/env';
import { Category } from './models/category.model';
import { Product } from './models/product.model';

// Conjunto fictício: 16 produtos distribuídos em 4 categorias.
// ATENÇÃO: este script apaga os documentos existentes nessas duas coleções.
// Execute exclusivamente em um banco de testes.
async function seed(): Promise<void> {
  await mongoose.connect(env.MONGODB_URI);

  await Product.deleteMany({});
  await Category.deleteMany({});

  const categories = await Category.insertMany([
    { nome: 'Informática', descricao: 'Computadores e equipamentos' },
    { nome: 'Periféricos', descricao: 'Acessórios e periféricos' },
    { nome: 'Áudio', descricao: 'Equipamentos de áudio' },
    { nome: 'Armazenamento', descricao: 'Dispositivos de armazenamento' },
  ]);

  await Product.insertMany([
    // Informática — 4 produtos
    { nome: 'Notebook Pro', descricao: 'Notebook para trabalho', preco: 4200, quantidadeEstoque: 8, ativo: true, categoriaId: categories[0]._id, tags: ['computador', 'trabalho'] },
    { nome: 'Notebook Compacto', descricao: 'Notebook leve', preco: 3100, quantidadeEstoque: 5, ativo: true, categoriaId: categories[0]._id, tags: ['computador'] },
    { nome: 'Desktop Gamer', descricao: 'Computador para jogos', preco: 5800, quantidadeEstoque: 3, ativo: true, categoriaId: categories[0]._id, tags: ['computador', 'gamer'] },
    { nome: 'Mini PC', preco: 1850, quantidadeEstoque: 7, ativo: false, categoriaId: categories[0]._id, tags: ['computador', 'compacto'] },

    // Periféricos — 4 produtos
    { nome: 'Mouse Óptico', descricao: 'Mouse USB', preco: 65, quantidadeEstoque: 40, ativo: true, categoriaId: categories[1]._id, tags: ['usb'] },
    { nome: 'Teclado Mecânico', descricao: 'Teclado ABNT2', preco: 280, quantidadeEstoque: 12, ativo: true, categoriaId: categories[1]._id, tags: ['teclado'] },
    { nome: 'Monitor 24', descricao: 'Monitor Full HD', preco: 899.9, quantidadeEstoque: 10, ativo: true, categoriaId: categories[1]._id, tags: ['monitor', 'fullhd'] },
    { nome: 'Webcam HD', descricao: 'Câmera para videoconferência', preco: 210, quantidadeEstoque: 0, ativo: false, categoriaId: categories[1]._id, tags: ['video', 'usb'] },

    // Áudio — 4 produtos
    { nome: 'Headset USB', descricao: 'Fone com microfone', preco: 190, quantidadeEstoque: 15, ativo: true, categoriaId: categories[2]._id, tags: ['fone'] },
    { nome: 'Caixa Bluetooth', descricao: 'Caixa portátil', preco: 230, quantidadeEstoque: 9, ativo: false, categoriaId: categories[2]._id, tags: ['bluetooth'] },
    { nome: 'Fone Intra-auricular', descricao: 'Fone compacto com fio', preco: 79.9, quantidadeEstoque: 25, ativo: true, categoriaId: categories[2]._id, tags: ['fone', 'audio'] },
    { nome: 'Microfone USB', descricao: 'Microfone para gravação', preco: 350, quantidadeEstoque: 6, ativo: true, categoriaId: categories[2]._id, tags: ['microfone', 'usb'] },

    // Armazenamento — 4 produtos
    { nome: 'SSD 1TB', descricao: 'Unidade de estado sólido', preco: 520, quantidadeEstoque: 20, ativo: true, categoriaId: categories[3]._id, tags: ['ssd'] },
    { nome: 'Pen Drive 64GB', descricao: 'Armazenamento USB', preco: 45, quantidadeEstoque: 60, ativo: true, categoriaId: categories[3]._id, tags: ['usb'] },
    { nome: 'HD Externo 2TB', descricao: 'Disco externo portátil', preco: 480, quantidadeEstoque: 11, ativo: true, categoriaId: categories[3]._id, tags: ['hd', 'externo'] },
    { nome: 'Cartão de Memória 128GB', descricao: 'Cartão microSD', preco: 95, quantidadeEstoque: 0, ativo: false, categoriaId: categories[3]._id, tags: ['memoria', 'microsd'] },
  ]);

  console.log('Seed concluído: 4 categorias e 16 produtos inseridos.');
  await mongoose.disconnect();
}

seed().catch(async () => {
  console.error('Falha ao inserir dados de teste.');
  await mongoose.disconnect();
  process.exit(1);
});
