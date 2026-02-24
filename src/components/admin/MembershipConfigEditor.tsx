import { useState } from 'react';
import { X, Save, Loader2, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useMembershipConfig } from '@/hooks/useMembershipConfig';
import { toast } from 'sonner';

interface MembershipConfigEditorProps {
  onClose: () => void;
}

export const MembershipConfigEditor = ({ onClose }: MembershipConfigEditorProps) => {
  const { levels, isLoading, error, updateLevel } = useMembershipConfig();
  const [searchTerm, setSearchTerm] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editValues, setEditValues] = useState<Record<string, string>>({});
  const [isSaving, setIsSaving] = useState(false);

  const filteredLevels = levels.filter(
    (level) =>
      level.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
      level.gema.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleEdit = (levelId: string, field: string, value: string) => {
    setEditingId(levelId);
    setEditValues((prev) => ({
      ...prev,
      [`${levelId}-${field}`]: value,
    }));
  };

  const handleSave = async (levelId: string) => {
    setIsSaving(true);
    try {
      const updates: Record<string, unknown> = {};
      
      Object.entries(editValues).forEach(([key, value]) => {
        if (key.startsWith(levelId)) {
          const field = key.replace(`${levelId}-`, '');
          if (field === 'precio') {
            updates.precio = parseFloat(value);
          } else if (field === 'anos') {
            updates.anos = parseInt(value);
          } else if (field === 'rci') {
            const level = levels.find((l) => l.id === levelId);
            if (level) {
              updates.topes = { ...level.topes, rci: parseInt(value) };
            }
          } else if (field === 'cruise') {
            const level = levels.find((l) => l.id === levelId);
            if (level) {
              updates.topes = { ...level.topes, cruise: parseInt(value) };
            }
          }
        }
      });

      await updateLevel(levelId, updates);
      toast.success('Membresía actualizada correctamente');
      setEditingId(null);
      setEditValues({});
    } catch (err) {
      toast.error('Error al actualizar la membresía');
    } finally {
      setIsSaving(false);
    }
  };

  const getValue = (levelId: string, field: string, defaultValue: number) => {
    const key = `${levelId}-${field}`;
    return editValues[key] !== undefined ? editValues[key] : String(defaultValue);
  };

  if (isLoading) {
    return (
      <Card className="bg-white border-gray-200 shadow-lg">
        <CardContent className="flex items-center justify-center py-8">
          <Loader2 className="h-6 w-6 animate-spin text-gray-500" />
          <span className="ml-2 text-gray-500">Cargando configuración...</span>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card className="bg-white border-red-300 shadow-lg">
        <CardContent className="py-4">
          <p className="text-red-600">{error}</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="bg-white border-gray-200 shadow-lg">
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-lg text-slate-800">Configuración de Membresías</CardTitle>
        <Button variant="ghost" size="icon" onClick={onClose}>
          <X className="h-4 w-4" />
        </Button>
      </CardHeader>
      <CardContent>
        <div className="mb-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Buscar por nivel o gema..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>

        <div className="max-h-96 overflow-y-auto space-y-2">
          {filteredLevels.map((level) => (
            <div
              key={level.id}
              className="bg-gray-50 border border-gray-100 rounded-lg p-3 grid grid-cols-6 gap-2 items-center text-sm"
            >
              <div className="col-span-1">
                <span className="font-medium text-slate-800">{level.nombre}</span>
                <span className="block text-xs text-blue-600">{level.gema}</span>
              </div>
              
              <div className="col-span-1">
                <label className="text-xs text-blue-600">Precio USD</label>
                <Input
                  type="number"
                  value={getValue(level.id, 'precio', level.precio)}
                  onChange={(e) => handleEdit(level.id, 'precio', e.target.value)}
                  className="h-8 text-sm"
                />
              </div>

              <div className="col-span-1">
                <label className="text-xs text-blue-600">Años</label>
                <Input
                  type="number"
                  value={getValue(level.id, 'anos', level.años)}
                  onChange={(e) => handleEdit(level.id, 'anos', e.target.value)}
                  className="h-8 text-sm"
                />
              </div>

              <div className="col-span-1">
                <label className="text-xs text-blue-600">Tope RCI</label>
                <Input
                  type="number"
                  value={getValue(level.id, 'rci', level.topes.rci)}
                  onChange={(e) => handleEdit(level.id, 'rci', e.target.value)}
                  className="h-8 text-sm"
                />
              </div>

              <div className="col-span-1">
                <label className="text-xs text-blue-600">Tope Cruise</label>
                <Input
                  type="number"
                  value={getValue(level.id, 'cruise', level.topes.cruise)}
                  onChange={(e) => handleEdit(level.id, 'cruise', e.target.value)}
                  className="h-8 text-sm"
                />
              </div>

              <div className="col-span-1 flex justify-end">
                {editingId === level.id && (
                  <Button
                    size="sm"
                    onClick={() => handleSave(level.id)}
                    disabled={isSaving}
                    className="h-8"
                  >
                    {isSaving ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Save className="h-4 w-4" />
                    )}
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>

        <p className="text-xs text-gray-500 mt-4">
          Total: {filteredLevels.length} de {levels.length} niveles
        </p>
      </CardContent>
    </Card>
  );
};
