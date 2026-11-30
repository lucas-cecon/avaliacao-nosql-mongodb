import { Schema, model } from 'mongoose';

const productSchema = new Schema(
  {
    nome: { type: String, required: true, trim: true, minlength: 2, maxlength: 100 },
    descricao: { type: String, trim: true, maxlength: 500 },
    preco: { type: Number, required: true, min: 0 },
    quantidadeEstoque: {
      type: Number,
      required: true,
      min: 0,
      validate: { validator: Number.isInteger, message: 'quantidadeEstoque deve ser um número inteiro.' },
    },
    ativo: { type: Boolean, default: true },
    categoriaId: { type: Schema.Types.ObjectId, ref: 'Category', required: true },
    tags: [{ type: String, trim: true }],
  },
  { timestamps: true, versionKey: false },
);

productSchema.index({ categoriaId: 1, ativo: 1 });
productSchema.index({ ativo: 1, preco: 1 });

export const Product = model('Product', productSchema);
