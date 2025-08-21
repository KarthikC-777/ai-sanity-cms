import { SpinnerComponent } from "./spinner.component";

const AnalysisDialog = () => {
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
        This collection has been put into the queue for ANALYSIS. Once it is
        ready you will see the status updated to&nbsp;
        <span style={{ fontWeight: "bolder" }}>
          Awaiting Taxonomy Update & Review.
        </span>
        where you will be able to use the analysis to prepare the collection for
        publishing.
      </div>
    </div>
  );
};

export default AnalysisDialog;
