import { useEffect, useRef } from "react";

interface UploadWidgetProps {
  setImageURL: (url: string) => void;
}

declare global {
  interface Window {
    cloudinary: any;
  }
}

export default function UploadWidget({ setImageURL }: UploadWidgetProps) {
  const cloudinaryRef = useRef<any>();
  const widgetRef = useRef<any>();

  useEffect(() => {
    cloudinaryRef.current = window.cloudinary;
    widgetRef.current = cloudinaryRef.current.createUploadWidget(
      {
        cloudName: "dhexjuuzd",
        uploadPreset: "upload-image",
      },
      (error: any, result: any) => {
        if (result && result.event === "success") {
          setImageURL(result.info.secure_url);
        } else if (error) {
          console.error("Error uploading image:", error);
        }
      }
    );
  }, [setImageURL]);

  return (
    <button
      type="button"
      onClick={() => widgetRef.current?.open()}
      className="bg-teal text-teal-light px-4 py-2 rounded-lg hover:bg-teal/80 transition-colors"
    >
      Add Image
    </button>
  );
}
