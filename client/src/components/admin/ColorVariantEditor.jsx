import React from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { ImageUploader } from './ImageUploader';

export const ColorVariantEditor = ({
  colors = [],
  onChangeColors,
  sizes = ['S', 'M', 'L', 'XL'],
  variants = [],
  onChangeVariants,
  productName = '',
}) => {
  const addColor = () => {
    const newColor = {
      name: 'New Color',
      hex: '#000000',
      code: 'CLR',
      images: [],
    };
    onChangeColors([...colors, newColor]);
  };

  const updateColor = (index, field, value) => {
    const updated = [...colors];
    updated[index][field] = value;
    onChangeColors(updated);
  };

  const removeColor = (index) => {
    onChangeColors(colors.filter((_, i) => i !== index));
  };

  const updateVariantStock = (colorName, size, stock) => {
    const existingIndex = variants.findIndex(
      (v) => v.color.toLowerCase() === colorName.toLowerCase() && v.size === size
    );

    if (existingIndex > -1) {
      const updated = [...variants];
      updated[existingIndex].stock = Math.max(0, parseInt(stock, 10) || 0);
      onChangeVariants(updated);
    } else {
      onChangeVariants([
        ...variants,
        {
          color: colorName,
          size,
          stock: Math.max(0, parseInt(stock, 10) || 0),
          variantSku: `SKU-${colorName.slice(0, 3).toUpperCase()}-${size}`,
        },
      ]);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="font-display uppercase tracking-wider text-sm font-bold text-white">
          Color Variants & Stock Matrix
        </h3>
        <button
          type="button"
          onClick={addColor}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-form-copper text-white text-xs font-mono font-bold hover:bg-form-saffron transition-colors"
        >
          <Plus className="w-3.5 h-3.5" /> Add Color
        </button>
      </div>

      {colors.map((color, cIdx) => (
        <div
          key={cIdx}
          className="p-5 bg-[#101217] border border-[#262a38] rounded-xl space-y-4"
        >
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <input
                type="color"
                value={color.hex || '#000000'}
                onChange={(e) => updateColor(cIdx, 'hex', e.target.value)}
                className="w-8 h-8 rounded border-none cursor-pointer bg-transparent"
              />
              <input
                type="text"
                value={color.name}
                onChange={(e) => updateColor(cIdx, 'name', e.target.value)}
                placeholder="Color Name (e.g. Obsidian Black)"
                className="px-3 py-1.5 bg-[#171922] border border-[#2d3243] rounded text-xs font-mono text-white focus:outline-none focus:border-form-copper"
              />
              <input
                type="text"
                value={color.code || ''}
                maxLength={4}
                onChange={(e) => updateColor(cIdx, 'code', e.target.value.toUpperCase())}
                placeholder="Code (BLK)"
                className="w-20 px-3 py-1.5 bg-[#171922] border border-[#2d3243] rounded text-xs font-mono uppercase text-white focus:outline-none focus:border-form-copper"
              />
            </div>
            {colors.length > 1 && (
              <button
                type="button"
                onClick={() => removeColor(cIdx)}
                className="text-gray-400 hover:text-rose-500 p-1"
                title="Remove color"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Color-specific Images */}
          <ImageUploader
            images={color.images || []}
            onChange={(imgs) => updateColor(cIdx, 'images', imgs)}
            label={`Images for ${color.name}`}
          />

          {/* Sizes Stock Matrix for this color */}
          <div className="space-y-2 pt-2 border-t border-[#202430]">
            <span className="text-[11px] font-mono uppercase text-gray-400 font-semibold">
              Inventory Stock per Size ({color.name})
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              {sizes.map((sz) => {
                const variant = variants.find(
                  (v) => v.color.toLowerCase() === color.name.toLowerCase() && v.size === sz
                );
                const stock = variant?.stock ?? 10;
                return (
                  <div key={sz} className="space-y-1">
                    <label className="text-[10px] font-mono text-gray-400 uppercase">
                      Size {sz}
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={stock}
                      onChange={(e) => updateVariantStock(color.name, sz, e.target.value)}
                      className="w-full px-3 py-1.5 bg-[#171922] border border-[#2d3243] rounded text-xs font-mono text-white focus:outline-none focus:border-form-copper"
                    />
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};
