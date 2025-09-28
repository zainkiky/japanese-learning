"use client";

import { useState, useEffect } from "react";
import { useSession } from "@/lib/auth-client";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { vocabularyClientService } from "@/lib/services/vocabularyClient";

interface VocabularyItem {
  id: number;
  kanji: string;
  hiragana: string;
  meaning: string;
  userId: string;
  createdAt: Date;
  updatedAt: Date;
}

interface NewVocabulary {
  kanji: string;
  hiragana: string;
  meaning: string;
}

export default function VocabularyPage() {
  const { data: session } = useSession();
  const [vocabularyList, setVocabularyList] = useState<VocabularyItem[]>([]);
  const [formData, setFormData] = useState<Partial<NewVocabulary>>({
    kanji: "",
    hiragana: "",
    meaning: ""
  });
  const [editingId, setEditingId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchVocabulary();
  }, []);

  const fetchVocabulary = async () => {
    try {
      const data = await vocabularyClientService.getAll();
      setVocabularyList(data);
    } catch (error) {
      console.error("Error fetching vocabulary:", error);
      toast.error("Failed to fetch vocabulary");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.kanji || !formData.hiragana || !formData.meaning) {
      toast.error("Please fill in all fields");
      return;
    }

    try {
      if (editingId) {
        await vocabularyClientService.update(editingId, formData as NewVocabulary);
        toast.success("Vocabulary updated successfully");
      } else {
        await vocabularyClientService.create({
          kanji: formData.kanji,
          hiragana: formData.hiragana,
          meaning: formData.meaning
        });
        toast.success("Vocabulary added successfully");
      }
      
      setFormData({ kanji: "", hiragana: "", meaning: "" });
      setEditingId(null);
      fetchVocabulary();
    } catch (error) {
      console.error("Error saving vocabulary:", error);
      toast.error("Failed to save vocabulary");
    }
  };

  const handleEdit = (item: VocabularyItem) => {
    setFormData({
      kanji: item.kanji,
      hiragana: item.hiragana,
      meaning: item.meaning
    });
    setEditingId(item.id);
  };

  const handleDelete = async (id: number) => {
    try {
      await vocabularyClientService.delete(id);
      toast.success("Vocabulary deleted successfully");
      fetchVocabulary();
    } catch (error) {
      console.error("Error deleting vocabulary:", error);
      toast.error("Failed to delete vocabulary");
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
      <h1 className="text-3xl font-bold mb-8">Vocabulary Management</h1>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div>
          <Card>
            <CardHeader>
              <CardTitle>{editingId ? "Edit Vocabulary" : "Add New Vocabulary"}</CardTitle>
              <CardDescription>Enter kanji, hiragana, and meaning for the vocabulary</CardDescription>
            </CardHeader>
            <form onSubmit={handleSubmit}>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="kanji">Kanji</Label>
                  <Input
                    id="kanji"
                    name="kanji"
                    value={formData.kanji || ""}
                    onChange={handleInputChange}
                    placeholder="駐車"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="hiragana">Hiragana</Label>
                  <Input
                    id="hiragana"
                    name="hiragana"
                    value={formData.hiragana || ""}
                    onChange={handleInputChange}
                    placeholder="ちゅうしゃ"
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
                    placeholder="parkir"
                    required
                  />
                </div>
              </CardContent>
              <CardFooter>
                <Button type="submit" className="w-full">
                  {editingId ? "Update Vocabulary" : "Add Vocabulary"}
                </Button>
              </CardFooter>
            </form>
          </Card>
        </div>

        <div>
          <Card>
            <CardHeader>
              <CardTitle>Your Vocabulary</CardTitle>
              <CardDescription>You have {vocabularyList.length} vocabulary entries</CardDescription>
            </CardHeader>
            <CardContent>
              {vocabularyList.length === 0 ? (
                <p className="text-center text-gray-500">No vocabulary entries yet</p>
              ) : (
                <div className="space-y-4">
                  {vocabularyList.map(item => (
                    <div key={item.id} className="border rounded-lg p-4 flex justify-between items-center">
                      <div>
                        <h3 className="font-bold">{item.kanji} ({item.hiragana})</h3>
                        <p className="text-gray-600">{item.meaning}</p>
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