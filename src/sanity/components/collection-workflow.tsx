import Image from "next/image";

const CollectionWorkFlow = () => {
  return (
    <div
      style={{
        width: "10vw",
        height: "50vh",
        position: "relative",
        display: "flex",
        paddingLeft: "100px",
      }}
    >
      <Image
        width={900}
        height={900}
        src="/img/workflow-collection.webp"
        alt="workflow-collection"
      />
    </div>
  );
};

export default CollectionWorkFlow;
