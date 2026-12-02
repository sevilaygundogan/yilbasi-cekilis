import { CreateRoomForm } from "@/ui/components/CreateRoomForm";

export default function HomePage() {
  return (
    <>
      <ol className="steps">
        <li>
          <span>1</span>Odayı kur, isimleri yaz
        </li>
        <li>
          <span>2</span>Linki gruba paylaş
        </li>
        <li>
          <span>3</span>Herkes kendi kağıdını çeksin
        </li>
      </ol>
      <CreateRoomForm />
    </>
  );
}
