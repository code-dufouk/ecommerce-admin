import React, { useState } from "react";
import { AdminLayout } from "@/components/layout";
import { FormSection, ImageUploader, TextInput } from "@/components/form-controls";
import { Button } from "@/components/shared";
import { useToast } from "@/hooks/use-toast";

export default function Homepage() {
  const { toast } = useToast();
  const [heroImage, setHeroImage] = useState<string[]>([]);
  const [heroUrl, setHeroUrl] = useState("/collections/new");
  
  const [ribbonText, setRibbonText] = useState("FREE SHIPPING ON ORDERS OVER $150");
  const [ribbonActive, setRibbonActive] = useState(true);

  const [saving, setSaving] = useState(false);

  const handleSave = () => {
    setSaving(true);
    setTimeout(() => {
      setSaving(false);
      toast({ title: "Homepage content saved", duration: 4000 });
    }, 600);
  };

  return (
    <AdminLayout title="Homepage Content">
      <div className="max-w-[800px] flex flex-col gap-8 pb-24">
        <FormSection title="Hero Banner">
          <ImageUploader images={heroImage} onChange={setHeroImage} />
          <TextInput label="Link URL" value={heroUrl} onChange={e => setHeroUrl(e.target.value)} />
          <div><Button onClick={handleSave} isLoading={saving}>Save Section</Button></div>
        </FormSection>

        <FormSection title="Discount Ribbon">
          <TextInput label="Ribbon Text" value={ribbonText} onChange={e => setRibbonText(e.target.value)} />
          <div className="flex items-center gap-2 mt-2">
            <input 
              type="checkbox" 
              id="ribbonActive" 
              checked={ribbonActive} 
              onChange={e => setRibbonActive(e.target.checked)} 
              className="accent-black w-4 h-4"
            />
            <label htmlFor="ribbonActive" className="text-[14px] text-[#222222]">Show ribbon on homepage</label>
          </div>
          <div className="mt-4"><Button onClick={handleSave} isLoading={saving}>Save Section</Button></div>
        </FormSection>
      </div>
    </AdminLayout>
  );
}
