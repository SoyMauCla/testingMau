import { useState } from 'react';
import { X, Save, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { usePerceivedValuesConfig } from '@/hooks/usePerceivedValuesConfig';
import { toast } from 'sonner';

interface PerceivedValuesEditorProps {
  onClose: () => void;
}

export const PerceivedValuesEditor = ({ onClose }: PerceivedValuesEditorProps) => {
  const { rows, isLoading, error, updateValue } = usePerceivedValuesConfig();
  const [editValues, setEditValues] = useState<Record<string, string>>({});
  const [savingKey, setSavingKey] = useState<string | null>(null);

  const handleEdit = (key: string, value: string) => {
    setEditValues((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  const handleSave = async (key: string) => {
    const newValue = editValues[key];
    if (newValue === undefined) return;

    setSavingKey(key);
    try {
      await updateValue(key, parseFloat(newValue));
      toast.success('Valor actualizado correctamente');
      setEditValues((prev) => {
        const copy = { ...prev };
        delete copy[key];
        return copy;
      });
    } catch (err) {
      toast.error('Error al actualizar el valor');
    } finally {
      setSavingKey(null);
    }
  };

  const getValue = (key: string, defaultValue: number) => {
    return editValues[key] !== undefined ? editValues[key] : String(defaultValue);
  };

  if (isLoading) {
    return (
      <Card className="bg-white border-gray-200 shadow-lg">
        <CardContent className="flex items-center justify-center py-8">
          <Loader2 className="h-6 w-6 animate-spin text-gray-500" />
          <span className="ml-2 text-gray-500">Cargando valores...</span>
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
        <CardTitle className="text-lg text-slate-800">Valores Percibidos</CardTitle>
        <Button variant="ghost" size="icon" onClick={onClose}>
          <X className="h-4 w-4" />
        </Button>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {rows.map((row) => (
            <div
              key={row.key}
              className="bg-gray-50 border border-gray-100 rounded-lg p-3 flex items-center gap-4"
            >
              <div className="flex-1">
                <p className="font-medium text-slate-800">{row.label}</p>
                <p className="text-xs text-gray-400 font-mono">{row.key}</p>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-gray-500">$</span>
                <Input
                  type="number"
                  value={getValue(row.key, row.value)}
                  onChange={(e) => handleEdit(row.key, e.target.value)}
                  className="w-32 h-8 text-sm"
                />
                <span className="text-gray-500 text-sm">USD</span>
              </div>

              {editValues[row.key] !== undefined && (
                <Button
                  size="sm"
                  onClick={() => handleSave(row.key)}
                  disabled={savingKey === row.key}
                  className="h-8"
                >
                  {savingKey === row.key ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Save className="h-4 w-4" />
                  )}
                </Button>
              )}
            </div>
          ))}
        </div>

        <p className="text-xs text-gray-500 mt-4">
          Estos valores se usan para calcular el valor percibido por el cliente.
        </p>
      </CardContent>
    </Card>
  );
};
