"use client";

import { useState, useEffect } from "react";
import { useSession } from "@/lib/auth-client";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { kanjiClientService } from "@/lib/services/kanjiClient";

interface KanjiItem {
  id: number;
  character: string;
  reading: string;
  meaning: string;
  userId: string;
  createdAt: Date;
  updatedAt: Date;
}

interface NewKanji {
  character: string;
  reading: string;
  meaning: string;
}

export default function KanjiPage() {
  const { data: session } = useSession();
  const [kanjiList, setKanjiList] = useState<KanjiItem[]>([]);
  const [formData, setFormData] = useState<Partial<NewKanji>>({
    character: "",
    reading: "",
    meaning: ""
  });
  const [editingId, setEditingId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchKanji();
  }, []);

  const fetchKanji = async () => {
    try {
      const data = await kanjiClientService.getAll();
      console.log(data)
      setKanjiList(data);
    } catch (error) {
      console.error("Error fetching kanji:", error);
      toast.error("Failed to fetch kanji");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.character || !formData.reading || !formData.meaning) {
      toast.error("Please fill in all fields");
      return;
    }

    try {
      if (editingId) {
        await kanjiClientService.update(editingId, formData as NewKanji);
        toast.success("Kanji updated successfully");
      } else {
        await kanjiClientService.create({
          character: formData.character,
          reading: formData.reading,
          meaning: formData.meaning
        });
        toast.success("Kanji added successfully");
      }
      
      setFormData({ character: "", reading: "", meaning: "" });
      setEditingId(null);
      fetchKanji();
    } catch (error) {
      console.error("Error saving kanji:", error);
      toast.error("Failed to save kanji");
    }
  };

  const handleEdit = (item: KanjiItem) => {
    setFormData({
      character: item.character,
      reading: item.reading,
      meaning: item.meaning
    });
    setEditingId(item.id);
  };

  const handleDelete = async (id: number) => {
    try {
      await kanjiClientService.delete(id);
      toast.success("Kanji deleted successfully");
      fetchKanji();
    } catch (error) {
      console.error("Error deleting kanji:", error);
      toast.error("Failed to delete kanji");
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  if (loading) {
    return (
      <div className="container mx-auto py-10">
        <h1 className="text-3xl font-bold">Loading...</h1>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-10">
      <h1 className="text-3xl font-bold mb-8">Kanji Management</h1>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div>
          <Card>
            <CardHeader>
              <CardTitle>{editingId ? "Edit Kanji" : "Add New Kanji"}</CardTitle>
              <CardDescription>Enter kanji character, reading, and meaning</CardDescription>
            </CardHeader>
            <form onSubmit={handleSubmit}>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="character">Character</Label>
                  <Input
                    id="character"
                    name="character"
                    value={formData.character || ""}
                    onChange={handleInputChange}
                    placeholder="駅"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="reading">Reading</Label>
                  <Input
                    id="reading"
                    name="reading"
                    value={formData.reading || ""}
                    onChange={handleInputChange}
                    placeholder="eki, ekki"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="meaning">Meaning</Label>
                  <Textarea
                    id="meaning"
                    name="meaning"
                    value={formData.meaning || ""}
                    onChange={handleInputChange}
                    placeholder="station"
                    required
                  />
                </div>
              </CardContent>
              <CardFooter>
                <Button type="submit" className="w-full">
                  {editingId ? "Update Kanji" : "Add Kanji"}
                </Button>
              </CardFooter>
            </form>
          </Card>
        </div>

        <div>
          <Card>
            <CardHeader>
              <CardTitle>Your Kanji</CardTitle>
              <CardDescription>You have {kanjiList.length} kanji entries</CardDescription>
            </CardHeader>
            <CardContent>
              {kanjiList.length === 0 ? (
                <p className="text-center text-gray-500">No kanji entries yet</p>
              ) : (
                <div className="space-y-4">
                  {kanjiList.map(item => (
                    <div key={item.id} className="border rounded-lg p-4 flex justify-between items-center">
                      <div>
                        <h3 className="font-bold text-2xl">{item.character}</h3>
                        <p className="text-gray-600">{item.reading} - {item.meaning}</p>
                      </div>
                      <div className="flex space-x-2">
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => handleEdit(item)}
                        >
                          Edit
                        </Button>
                        <Button 
                          variant="destructive" 
                          size="sm"
                          onClick={() => handleDelete(item.id)}
                        >
                          Delete
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}