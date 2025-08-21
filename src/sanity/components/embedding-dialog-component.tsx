import { SpinnerComponent } from "./spinner.component";

const EmbeddingDialog = () => {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
      }}
    >
      <div>
        <SpinnerComponent />
      </div>
      <div
        style={{
          padding: "20px",
          lineHeight: "2rem",
          letterSpacing: "0.03125rem",
        }}
      >
        This collection has been put into the queue for EMBEDDING. This is when
        we translate the content into a machine readable format that can be used
        to dynamically compose it for presentation.
      </div>
    </div>
  );
};

export default EmbeddingDialog;
