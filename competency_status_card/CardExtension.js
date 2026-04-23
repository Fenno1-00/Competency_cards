sap.ui.define(["sap/ui/integration/Extension"], function (Extension) {
  "use strict";

  return Extension.extend("competency_status_card.CardExtension", {
    getData: function () {
      var oCard = this.getCard();

      return oCard.resolveDestination("comp_mat_card")
        .then(function (sBaseUrl) {
          return fetch(sBaseUrl + "/icv/employees/me", {
            headers: { "Accept": "application/json" }
          });
        })
        .then(function (oResponse) {
          if (!oResponse.ok) {
            throw new Error("Request failed: " + oResponse.status);
          }
          return oResponse.json();
        })
        .then(function (oData) {
          var aAssessments = Array.isArray(oData.assessments) ? oData.assessments : [];
          var iTotalCount = aAssessments.length;

          var aItems = aAssessments
            .filter(function (oItem) {
              return oItem.status && oItem.status.statusName === "Overdue";
            })
            .map(function (oItem) {
              var sValidUntil = oItem.validUntil
                ? oItem.validUntil.slice(0, 10)
                : null;

              return {
                title: oItem.competence ? oItem.competence.externalName : oItem.competenceId,
                infoText: "Overdue",
                description: sValidUntil ? "Valid until: " + sValidUntil : "",
                highlight: "Error"
              };
            });

          return {
            defaultFullName: oData.defaultFullName || "",
            statusText: aItems.length + " / " + iTotalCount + " overdue",
            items: aItems
          };
        })
        .catch(function (error) {
          console.error("Card data error:", error);
          return {
            defaultFullName: "",
            statusText: "—",
            items: []
          };
        });
    }
  });
});
