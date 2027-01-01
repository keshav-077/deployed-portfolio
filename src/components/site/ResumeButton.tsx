import { useState } from "react";
import { Button } from "@astryxdesign/core/Button";
import { Text } from "@astryxdesign/core/Text";
import { Download } from "lucide-react";
import { profile } from "@/data/profile";

/** Downloads the résumé. If the file cannot be fetched, says so and stays on the page (R4.4, R4.5). */
export function ResumeButton({ size = "lg" }: { size?: "md" | "lg" }) {
  const [failed, setFailed] = useState(false);

  const download = async () => {
    setFailed(false);
    try {
      const response = await fetch(profile.resumePath);
      const blob = await response.blob();
      // The host answers unknown paths with the page itself, so check the type as well as the status.
      if (!response.ok || !blob.type.includes("pdf")) throw new Error(`Résumé request failed (${response.status})`);
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = profile.resumePath.split("/").pop() ?? "resume.pdf";
      link.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch {
      setFailed(true);
    }
  };

  return (
    <>
      <Button label="Download résumé" variant="secondary" size={size} icon={<Download size={18} aria-hidden="true" />} clickAction={download} />
      {failed && (
        <Text as="p" type="supporting" role="alert" className="basis-full text-danger">
          The résumé could not be downloaded. Email {profile.email} and I will send it.
        </Text>
      )}
    </>
  );
}
