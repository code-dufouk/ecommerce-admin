import React, { useState } from "react";
import { AdminLayout } from "@/components/layout";
import { FormSection, TextInput, TextArea, Select } from "@/components/form-controls";
import { Button } from "@/components/shared";
import { useToast } from "@/hooks/use-toast";
import { Package, Banknote, Headset, ShieldCheck, Truck, Gift } from "lucide-react";

const ICON_MAP: Record<string, React.ReactNode> = {
  Package: <Package size={20} />,
  Banknote: <Banknote size={20} />,
  Headset: <Headset size={20} />,
  ShieldCheck: <ShieldCheck size={20} />,
  Truck: <Truck size={20} />,
  Gift: <Gift size={20} />
};

export default function ShippingCards() {
  const { toast } = useToast();
  const [cards, setCards] = useState([
    { id: 1, icon: "Truck", title: "Ship It Free", description: "On all orders over $150." },
    { id: 2, icon: "ShieldCheck", title: "Money-Back Guarantee", description: "30-day returns." },
    { id: 3, icon: "Headset", title: "24/7 Customer Support", description: "We're here to help." },
    { id: 4, icon: "Banknote", title: "Safe Checkout", description: "100% secure payments." },
  ]);

  const [saving, setSaving] = useState(false);

  const handleSave = () => {
    setSaving(true);
    setTimeout(() => {
      setSaving(false);
      toast({ title: "Shipping cards saved", duration: 4000 });
    }, 600);
  };

  return (
    <AdminLayout title="Shipping Cards">
      <div className="max-w-[800px] flex flex-col gap-6 pb-24">
        {cards.map((card, idx) => (
          <FormSection key={card.id} title={`Card ${idx + 1}`}>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Select 
                label="Icon" 
                value={card.icon} 
                onChange={(e) => {
                  const newCards = [...cards];
                  newCards[idx].icon = e.target.value;
                  setCards(newCards);
                }}
              >
                {Object.keys(ICON_MAP).map(key => (
                  <option key={key} value={key}>{key}</option>
                ))}
              </Select>
              <div className="col-span-2">
                <TextInput 
                  label="Title" 
                  value={card.title} 
                  onChange={(e) => {
                    const newCards = [...cards];
                    newCards[idx].title = e.target.value;
                    setCards(newCards);
                  }}
                />
              </div>
            </div>
            <TextInput 
              label="Description" 
              value={card.description} 
              onChange={(e) => {
                const newCards = [...cards];
                newCards[idx].description = e.target.value;
                setCards(newCards);
              }}
            />
          </FormSection>
        ))}
      </div>

      <div className="fixed bottom-0 left-[240px] right-0 h-[72px] bg-white border-t border-[#e5e5e5] px-8 flex items-center justify-end z-20">
        <Button onClick={handleSave} isLoading={saving}>Save All Cards</Button>
      </div>
    </AdminLayout>
  );
}
