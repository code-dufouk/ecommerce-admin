import React, { useState } from "react";
import { AdminLayout } from "@/components/layout";
import { FormSection, TextInput } from "@/components/form-controls";
import { Button } from "@/components/shared";
import { useToast } from "@/hooks/use-toast";

export default function Footer() {
  const { toast } = useToast();
  const [socials, setSocials] = useState([
    { platform: "Instagram", url: "https://instagram.com/minna", active: true },
    { platform: "Pinterest", url: "https://pinterest.com/minna", active: true },
    { platform: "TikTok", url: "", active: false },
    { platform: "X", url: "", active: false },
    { platform: "YouTube", url: "", active: false },
  ]);

  const [copyright, setCopyright] = useState("2025 MINNA. All rights reserved.");
  const [saving, setSaving] = useState(false);

  const handleSave = () => {
    setSaving(true);
    setTimeout(() => {
      setSaving(false);
      toast({ title: "Footer settings saved", duration: 4000 });
    }, 600);
  };

  return (
    <AdminLayout title="Footer Settings">
      <div className="max-w-[800px] flex flex-col gap-8 pb-24">
        <FormSection title="Social Media Links">
          {socials.map((social, idx) => (
            <div key={social.platform} className="flex items-center gap-4">
              <div className="w-[120px] text-[14px] font-medium">{social.platform}</div>
              <div className="flex-1">
                <TextInput 
                  value={social.url} 
                  placeholder={`Enter ${social.platform} URL`}
                  onChange={e => {
                    const newSocials = [...socials];
                    newSocials[idx].url = e.target.value;
                    setSocials(newSocials);
                  }}
                />
              </div>
              <div className="flex items-center gap-2">
                <input 
                  type="checkbox" 
                  checked={social.active}
                  onChange={e => {
                    const newSocials = [...socials];
                    newSocials[idx].active = e.target.checked;
                    setSocials(newSocials);
                  }}
                  className="accent-black w-4 h-4"
                />
                <span className="text-[14px]">Active</span>
              </div>
            </div>
          ))}
        </FormSection>

        <FormSection title="Copyright">
          <TextInput 
            label="Copyright Text"
            value={copyright} 
            onChange={e => setCopyright(e.target.value)} 
          />
        </FormSection>
      </div>

      <div className="fixed bottom-0 left-[240px] right-0 h-[72px] bg-white border-t border-[#e5e5e5] px-8 flex items-center justify-end z-20">
        <Button onClick={handleSave} isLoading={saving}>Save Settings</Button>
      </div>
    </AdminLayout>
  );
}
