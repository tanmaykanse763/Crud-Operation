sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/m/Dialog",
    "sap/m/Button",
    "sap/m/Label",
    "sap/m/Input",
    "sap/m/Select",
    "sap/m/MessageBox",
    "sap/m/MessageToast",
    "sap/ui/layout/form/SimpleForm",
    "sap/ui/core/Item"
], function (
    Controller,
    Dialog,
    Button,
    Label,
    Input,
    Select,
    MessageBox,
    MessageToast,
    SimpleForm,
    Item
) {

    "use strict";

    return Controller.extend("project2.controller.View1", {

    
        // FORMATTERS

        formatPrice: function (v) {
            if (!v) {
                return "";
            }
            return "₹ " + parseFloat(v).toFixed(2);
        },

        formatDiscontinued: function (v) {
            return v ? "Yes" : "No";
        },

        formatStockStatus: function (v) {
            return v <= 5 ? "Low Stock" : "Available";
        },

        // INIT

        onInit: function () {
            this._oDialog = null;
            this._sMode = "";
        },

        // GET SELECTED ROW

        _getSelectedPath: function () {

            var oTable = this.getView().byId("productTable");
            var oItem = oTable.getSelectedItem();

            if (!oItem) {
                return null;
            }

            return oItem.getBindingContext().getPath();
        },

        _getSelectedData: function () {

            var oTable = this.getView().byId("productTable");
            var oItem = oTable.getSelectedItem();

            if (!oItem) {
                return null;
            }

            return oItem.getBindingContext().getObject();
        },

        // OPEN CREATE

        onOpenCreateDialog: function () {

            this._sMode = "CREATE";
            this._openDialog();
            this._clearForm();
        },

        // OPEN UPDATE

        onOpenUpdateDialog: function () {

            var oData = this._getSelectedData();

            if (!oData) {
                MessageBox.warning("Select product first");
                return;
            }

            this._sMode = "UPDATE";
            this._openDialog();
            this._fillForm(oData);
        },

        // CREATE DIALOG

        _openDialog: function () {

            var that = this;

            if (!this._oDialog) {

                this._oDialog = new Dialog({

                    title: "Product Details",
                    contentWidth: "450px",

                    content: new SimpleForm({

                        editable: true,

                        content: [

                            new Label({ text: "Product Name" }),
                            new Input("inpName"),

                            new Label({ text: "Price" }),
                            new Input("inpPrice", { type: "Number" }),

                            new Label({ text: "Quantity Per Unit" }),
                            new Input("inpQty"),

                            new Label({ text: "Units In Stock" }),
                            new Input("inpStock", { type: "Number" }),

                            new Label({ text: "Discontinued" }),
                            new Select("selDisc", {
                                items: [
                                    new Item({ key: "false", text: "No" }),
                                    new Item({ key: "true", text: "Yes" })
                                ]
                            })

                        ]
                    }),

                    beginButton: new Button({

                        text: "Save",
                        type: "Emphasized",

                        press: function () {
                            that.onSave();
                        }

                    }),

                    endButton: new Button({

                        text: "Cancel",

                        press: function () {
                            that._oDialog.close();
                        }

                    })
                });

                this.getView().addDependent(this._oDialog);
            }

            this._oDialog.open();
        },

        // CLEAR FORM
        

        _clearForm: function () {

            sap.ui.getCore().byId("inpName").setValue("");
            sap.ui.getCore().byId("inpPrice").setValue("");
            sap.ui.getCore().byId("inpQty").setValue("");
            sap.ui.getCore().byId("inpStock").setValue("");
            sap.ui.getCore().byId("selDisc").setSelectedKey("false");
        },

        // FILL FORM (UPDATE)

        _fillForm: function (oData) {

            sap.ui.getCore().byId("inpName").setValue(oData.ProductName);
            sap.ui.getCore().byId("inpPrice").setValue(oData.UnitPrice);
            sap.ui.getCore().byId("inpQty").setValue(oData.QuantityPerUnit);
            sap.ui.getCore().byId("inpStock").setValue(oData.UnitsInStock);
            sap.ui.getCore().byId("selDisc")
                .setSelectedKey(oData.Discontinued ? "true" : "false");
        },

        // SAVE (CREATE / UPDATE)

        onSave: function () {

            var sName = sap.ui.getCore().byId("inpName").getValue();
            var sPrice = sap.ui.getCore().byId("inpPrice").getValue();
            var sQty = sap.ui.getCore().byId("inpQty").getValue();
            var sStock = sap.ui.getCore().byId("inpStock").getValue();
            var sDisc = sap.ui.getCore().byId("selDisc").getSelectedKey();

            if (!sName || !sPrice) {
                MessageBox.warning("Fill mandatory fields");
                return;
            }

            var oModel = this.getView().getModel();

            var oData = {

                ProductName: sName,
                SupplierID: 1,
                CategoryID: 1,
                QuantityPerUnit: sQty,
                UnitPrice: parseFloat(sPrice),
                UnitsInStock: parseInt(sStock || 0),
                UnitsOnOrder: 0,
                ReorderLevel: 5,
                Discontinued: (sDisc === "true")
            };

            var that = this;

            // CREATE
            if (this._sMode === "CREATE") {

                oModel.create("/Products", oData, {

                    success: function () {
                        MessageToast.show("Product Created");
                        that._oDialog.close();
                    },

                    error: function () {
                        MessageBox.error("Create Failed (Read Only Service)");
                    }
                });
            }

            // UPDATE
            if (this._sMode === "UPDATE") {

                var sPath = this._getSelectedPath();

                oModel.update(sPath, oData, {

                    success: function () {
                        MessageToast.show("Product Updated");
                        that._oDialog.close();
                    },

                    error: function () {
                        MessageBox.error("Update Failed");
                    }
                });
            }
        },


        // DELETE

        onDelete: function () {

            var sPath = this._getSelectedPath();

            if (!sPath) {
                MessageBox.warning("Select product first");
                return;
            }

            var oModel = this.getView().getModel();

            MessageBox.confirm("Delete this product?", {

                onClose: function (oAction) {

                    if (oAction === MessageBox.Action.OK) {

                        oModel.remove(sPath, {

                            success: function () {
                                MessageToast.show("Deleted");
                            },

                            error: function () {
                                MessageBox.error("Delete Failed");
                            }
                        });
                    }
                }
            });
        }

    });

});
