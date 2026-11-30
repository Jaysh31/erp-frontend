import { BrowserRouter, Routes, Route, Navigate, useParams } from "react-router-dom";
import { AdminThemeProvider } from './admin-theme/AdminThemeContext';
import { ModuleProvider } from './context/ModuleContext';
import { FormStateProvider } from "./context/FormStateContext";
import LoginPage from "./pages/LoginPage";
import MainLayout from "./layouts/MainLayout";
import HomePage from "./pages/HomePage";
import { ProtectedRoute } from "./components/ProtectedRoute";
import ChatBot from "./pages/components/chatbot/ChatBot";


import DashboardPage from "./pages/DashboardPages/DashboardPage";
import ManufacturingDashboard from "./pages/DashboardPages/ManufacturingDashboard";
import ItemGroupForm from "./pages/Setup/Itemgroupform";
import ItemGroupList from "./pages/Setup/Itemgrouplist";
import Itemlist from "./pages/Setup/Itemlist";
import ItemForm from "./pages/Setup/Itemform";

import ItemAttributeForm from "./pages/Setup/ItemAttributeForm";
import WarehouseForm from "./pages/Setup/WarehouseForm";
import WarehouseList from "./pages/Setup/WarehouseList";
import UOMForm from "./pages/Setup/UOMForm";
import UOMList from "./pages/Setup/UOMList";
import Settings from "./pages/Settings";
import BOMPage from "./pages/Manufacturing/BOMPage";
import NewBOMPage from "./pages/Manufacturing/Newbompage";
import JobCardManagement from "./pages/Manufacturing/JobCardManagement";
import JobCardForm from "./pages/Manufacturing/JobCardForm";
import Stockentry from "./pages/Manufacturing/Stockentry";
import SalesOrder from "./pages/Sales/SalesOrder";
import CreateSalesOrder from './pages/Sales/CreateSalesOrder';
import SalesInvoice from "./pages/Sales/SalesInvoice";
import CompanyList from "./pages/CompanyList";
import AddCompanyForm from "./pages/AddCompanyForm";
import LetterHeadList from "./pages/LetterHeadList";
import AddLetterHeadForm from "./pages/AddLetterHeadForm";
import QuotationPage from "./pages/Sales/QuotationPage";
import CreateQuotationPage from "./pages/Sales/CreateQuotation";
import PriceList from "./pages/PriceList";
import ItemPrice from "./pages/ItemPrice";
import PricingRule from "./pages/PricingRule";
import CouponCode from "./pages/CouponCode";
import Supplier from "./pages/Supplier";
import AddSupplier from "./pages/AddSupplier";
import SupplierGroup from "./pages/SupplierGroup";
import Contacts from "./pages/Contacts";
import MaterialRequest from "./pages/MaterialRequest";
import PurchaseOrder from "./Purchasing/PurchaseOrder";
import RequestForQuotation from "./pages/RequestForQuotation";
import NewSupplierQuotation from "./pages/NewSupplierQuotation";
import SupplierQuotation from "./pages/SupplierQuotation";
import PurchaseInvoice from "./Purchasing/PurchaseInvoice";
import Accounts from "./pages/Accounts";
import ChartOfAccounts from "./pages/ChartOfAccounts";
import LedgerAccounts from "./pages/LedgerAccounts";
import DeliveryChallan from "./pages/Sales/Delivery_Challan";
import DeliveryChallanForm from "./pages/Sales/CreateDeliveryChallan";
import OutstandingDashboard from "./pages/OutstandingDashboard";
import CustomerPayments from "./pages/CustomerPayments";
import WorkOrderForm from "./pages/Manufacturing/WorkOrderForm";
import WorkOrderList from "./pages/Manufacturing/WorkOrder";
import Workstation from "./pages/Workstation";
import NewWorkstation from "./pages/NewWorkstation";
import OperationListing from "./pages/Setup/OperationListing";
import OperationQuickAdd from "./pages/Setup/OperationQuickAdd";
import LeadManagement from "./pages/Sales/LeadManagement";
import LeadForm from "./pages/Sales/LeadForm";
import StockentryForm2 from "./pages/Manufacturing/StockentryForm2";
import PurchaseOrderForm from "./Purchasing/PurchaseOrderForm";
import SalesDashboard from "./pages/DashboardPages/SalesDashboard";
import PurchasingDashboard from "./pages/DashboardPages/PurchasingDashboard";
import AccountingDashboard from "./pages/DashboardPages/AccountingDashboard";
import SetupDashboard from "./pages/DashboardPages/SetupDashboard";
import OrganizationDashboard from "./pages/DashboardPages/OrganizationDashboard";
import ToolsDashboard from "./pages/DashboardPages/ToolsDashboard";
import ReportsDashboard from "./pages/DashboardPages/ReportsDashboard";
import StockDashboard from "./pages/DashboardPages/StockDashboard";
import QualityDashboard from "./pages/DashboardPages/QualityDashboard";
import GRNForm from "./Purchasing/GRNForm";
import GRNList from "./Purchasing/GRNList";
import PurchaseInvoiceFormComponent from "./Purchasing/PurchaseBillForm";
import UserManagement from "./pages/UserManagement/UserManagement";
import Employee from "./pages/Setup/Employee";
import EmployeeForm from "./pages/Setup/EmployeeForm";
import UserForm from "./pages/UserManagement/UserForm";
import UserCreate from "./pages/Setup/UserCreate";
import UserRoles from "./pages/Setup/UserRoles";
import RoleForm from "./pages/UserManagement/RoleForm";
import RoleList from "./pages/UserManagement/RoleList";
import ModulePermissions from "./pages/UserManagement/ModulePermissions";
import InventoryList from "./pages/Manufacturing/InventoryList";
import QualityInspectionList from "./pages/QualityInspectionList";
import QualityInspectionForm from "./pages/QualityInspectionForm";
import ContactForm from "./pages/ContactForm";
import SubModulePermissions from "./pages/UserManagement/SubModulePermissions";
import CreateSalesBill from "./pages/Sales/CreateSalesInvoice";
import BankDetailsForm from "./pages/BankDetailsForm";
import AddCustomer from "./pages/AddCustomer";
import Customer from "./pages/Customer";
import SupplierBillForm from "./pages/accounts/SupplierBillForm";
import InputShowcase from "./pages/accounts/InputShowcase";
import CustomerInvoices from "./pages/Sales/customerinvoices";
import DebitListingPage from "./pages/DebitListingPage";
import InventoryDetail from "./pages/Manufacturing/InventoryDetail";
import ProformaInvoice from "./pages/Sales/ProformaInvoice";
import CreateProformaInvoice from "./pages/Sales/CreateProformaInvoice";
import ItemBulkUpload from "./pages/Setup/Itembulkupload";
import GeneralAccountEntry from "./pages/Generalaccountentry";
import CreditForm from "./pages/CreditForm";
import DebitForm from "./pages/DebitForm";
import GAEForm from "./pages/GAEForm";
import CreditListingPage from "./pages/CreditListingPage";
import AccountEntryDetails from "./pages/AccountEntryDetails";
import { SalesReportPage } from "./pages/UserManagement/SalesReportPage";
import { PurchaseReportPage } from "./pages/UserManagement/PurchaseReportPage";
const PurchaseInvoiceForm = PurchaseInvoiceFormComponent as unknown as React.ComponentType;


// ────────────────────────────────────────────────────────────
// FIXED REDIRECT HELPER
// ────────────────────────────────────────────────────────────
function RedirectTo({ to }: { to: (id: string) => string }) {
  const { id } = useParams<{ id: string }>();
  if (!id) return <Navigate to="/" replace />;
  return <Navigate to={to(id)} replace />;
}

function App() {
  return (
    <AdminThemeProvider>
      
      <ModuleProvider>
        <FormStateProvider>
          <BrowserRouter>
            <Routes>
              {/* Public routes (Accessible without login) */}
              <Route path="/" element={<LoginPage />} />
              <Route path="/Login" element={<LoginPage />} />

              {/* Home - protected, but outside MainLayout */}
              <Route
                path="/home"
                element={
                  <ProtectedRoute>
                    <HomePage />
                  </ProtectedRoute>
                }
              />

              {/* ✅ PROTECTED ROUTES: Everything inside MainLayout is locked behind the login check */}
              <Route 
                element={
                  <ProtectedRoute>
                    <MainLayout />
                  </ProtectedRoute>
                }
              >
                <Route path="/dashboard" element={<DashboardPage />} />
                <Route path="/sales-order" element={<SalesOrder />} />
                <Route path="/sales-order/new" element={<CreateSalesOrder />} />
                <Route path="/sales-order/:id" element={<CreateSalesOrder />} />
                <Route path="/lead" element={<LeadManagement />} />
                <Route path="/leads/new" element={<LeadForm />} />
                <Route path="/leads/:id" element={<LeadForm />} />
                <Route path="/lead/:id" element={<RedirectTo to={(id) => `/leads/${id}`} />} />
                <Route path="/quotation" element={<QuotationPage />} />
                <Route path="/quotation/new" element={<CreateQuotationPage />} />
                <Route path="/quotation/:id" element={<CreateQuotationPage />} />

                <Route path="/price-list" element={<PriceList />} />
                <Route path="/item-price" element={<ItemPrice />} />
                <Route path="/pricing-rule" element={<PricingRule />} />
                <Route path="/coupon-code" element={<CouponCode />} />
                <Route path="/supplier" element={<Supplier />} />
                <Route path="/supplier/:id" element={<AddSupplier />} />
                <Route path="/supplier/new" element={<AddSupplier />} />
                <Route path="/supplier-group" element={<SupplierGroup />} />
                <Route path="/contacts" element={<Contacts />} />
                <Route path="/contacts/new" element={<ContactForm />} />
                <Route path="/contacts/edit/:id" element={<ContactForm />} />
                <Route path="/contacts/view/:id" element={<ContactForm />} />
                <Route path="/material-request" element={<MaterialRequest />} />
                <Route path="/purchase-order" element={<PurchaseOrder />} />
                <Route path="/purchase-order/new" element={<PurchaseOrderForm />} />
                <Route path="/purchase-order/edit/:id" element={<PurchaseOrderForm />} />
                <Route path="/purchase-order/view/:id" element={<PurchaseOrderForm />} />
                <Route path="/purchase-order/:id" element={<RedirectTo to={(id) => `/purchase-order/view/${id}`} />} />
                <Route path="/request-for-quotation" element={<RequestForQuotation />} />
                <Route path="/supplier-quotation" element={<SupplierQuotation />} />
                <Route path="/supplier-quotation/new" element={<NewSupplierQuotation />} />
                <Route path="/purchase-invoice" element={<PurchaseInvoice />} />
                <Route path="/purchase-invoice/new" element={<PurchaseInvoiceForm />} />
                <Route path="/purchase-invoice/edit/:id" element={<PurchaseInvoiceForm />} />
                <Route path="/purchase-invoice/:id" element={<RedirectTo to={(id) => `/purchase-invoice/edit/${id}`} />} />
                <Route path="/reports/purchase-register" element={<PurchaseReportPage />} />
<Route path="/reports/sales-register" element={<SalesReportPage />} />
                <Route path="/customer" element={<Customer />} />
                <Route path="/customer/add" element={<AddCustomer />} />
                <Route path="/customer/edit/:id" element={<AddCustomer />} />
                <Route path="/customer/view/:id" element={<AddCustomer />} />
                <Route path="/customer/:id" element={<RedirectTo to={(id) => `/customer/view/${id}`} />} />

                <Route path="/Tax-Invoice" element={<SalesInvoice />} />
                <Route path="/Tax-Invoice/new" element={<CreateSalesBill />} />
                <Route path="/Tax-Invoice/edit/:id" element={<CreateSalesBill />} />
                <Route path="/Tax-Invoice/view/:id" element={<CreateSalesBill />} />
                <Route path="/Tax-Invoice/:id" element={<RedirectTo to={(id) => `/Tax-Invoice/edit/${id}`} />} />

                {/* Module Dashboards */}
                <Route path="/dashboard/manufacturing" element={<ManufacturingDashboard />} />
                <Route path="/dashboard/sales" element={<SalesDashboard />} />
                <Route path="/dashboard/setup" element={<SetupDashboard />} />
                <Route path="/dashboard/purchasing" element={<PurchasingDashboard />} />
                <Route path="/dashboard/organization" element={<OrganizationDashboard />} />
                <Route path="/dashboard/accounting" element={<AccountingDashboard />} />
                <Route path="/dashboard/tools" element={<ToolsDashboard />} />
                <Route path="/dashboard/reports" element={<ReportsDashboard />} />
                <Route path="/dashboard/stock" element={<StockDashboard />} />
                <Route path="/dashboard/quality" element={<QualityDashboard />} />

                <Route path="/accounts" element={<Accounts />} />

                <Route path="/chart-of-accounts" element={<ChartOfAccounts />} />
                <Route path="/ledger-accounts" element={<LedgerAccounts />} />
                <Route path="/delivery-challan" element={<DeliveryChallan />} />
                <Route path="/delivery-challan/edit/:id" element={<DeliveryChallanForm />} />
                <Route path="/delivery-challan/new" element={<DeliveryChallanForm />} />
                <Route path="/delivery-challan/view/:id" element={<DeliveryChallanForm />} />
                <Route path="/delivery-challan/:id" element={<RedirectTo to={(id) => `/delivery-challan/view/${id}`} />} />
                <Route path="/outstanding-receivables" element={<OutstandingDashboard />} />
                <Route path="/customer-payments" element={<CustomerPayments />} />
                <Route path="/customer-invoices" element={<CustomerInvoices />} />

                <Route path="/accounts/entry" element={<GeneralAccountEntry />} />
                <Route path="/ledger-accounts" element={<LedgerAccounts />} />
                <Route path="/account-entry/:id" element={<AccountEntryDetails />} />

                <Route path="/customer-receipts" element={<CreditListingPage />} />
                <Route path="/Credit-notes-all" element={<Navigate to="/customer-receipts" replace />} />

                <Route 
                  path="/receivables/new-credits" 
                  element={<CreditForm />} 
                  handle={{ 
                    breadcrumb: [
                      { label: "Accounting", path: "/dashboard/accounting" },
                      { label: "Customer Receipts", path: "/customer-receipts" },
                      { label: "Add Customer Receipt Entry" }
                    ]
                  }}
                />
                <Route path="/receivables/new-debits" element={<DebitForm />} />
                
                <Route path="/supplier-bills" element={<DebitListingPage />} />
                <Route path="/payables/supplier-bills" element={<DebitListingPage />} />
                
                <Route path="/GeneralAccountEntry" element={<GAEForm />} />

                <Route path="/job-card" element={<JobCardManagement />} />
                <Route path="/job-cards/new" element={<JobCardForm />} />
                <Route path="/job-cards/:id" element={<JobCardForm />} />
                <Route path="/job-card/:id" element={<RedirectTo to={(id) => `/job-cards/${id}`} />} />

                <Route path="/item-group" element={<ItemGroupList />} />
                <Route path="/item-group/:id" element={<ItemGroupForm />} />

                <Route path="/sales/item-list" element={<Itemlist />} />
                <Route path="/item/:id" element={<ItemForm />} />
                <Route path="/sales/item-group" element={<ItemGroupList />} />
                <Route path="/item-group/:id" element={<ItemGroupForm />} />

                <Route path="/stock-entry" element={<Stockentry />} />
                <Route path="/stock-entry/new" element={<StockentryForm2 />} />
                <Route path="/stock-entry/:id" element={<StockentryForm2 />} />

                <Route path="/InventoryList" element={<InventoryList />} />
                <Route path="/InventoryList/:itemCode" element={<InventoryDetail />} />
                <Route path="/inventory/detail/:itemCode" element={<InventoryDetail />} />

                <Route path="/item-bulk-upload" element={<ItemBulkUpload />} />
                <Route path="/item-list" element={<Itemlist />} />
                <Route path="/item/:id" element={<ItemForm />} />
                <Route path="/item-list/:id" element={<RedirectTo to={(id) => `/item/${id}`} />} />
                <Route path="/item-attribute/new" element={<ItemAttributeForm />} />
                <Route path="/item-attribute/:id" element={<ItemAttributeForm />} />

                <Route path="/proforma-invoice" element={<ProformaInvoice />} />
                <Route path="/proforma-invoice/new" element={<CreateProformaInvoice />} />
                <Route path="/proforma-invoice/:id" element={<CreateProformaInvoice />} />

                <Route path="/company" element={<CompanyList />} />
                <Route path="/company/new" element={<AddCompanyForm />} />
                <Route path="/company/:id" element={<AddCompanyForm />} />
                <Route path="/letter-head" element={<LetterHeadList />} />
                <Route path="/letter-head/new" element={<AddLetterHeadForm />} />
                <Route path="/letter-head/:id" element={<AddLetterHeadForm />} />
                <Route path="/module/:moduleId/submodules" element={<SubModulePermissions />} />

                <Route path="/grn" element={<GRNList />} />
                <Route path="/grn/new" element={<GRNForm />} />
                <Route path="/grn/:id" element={<GRNForm />} />

                <Route path="/warehouse" element={<WarehouseList />} />
                <Route path="/warehouse/new" element={<WarehouseForm />} />
                <Route path="/warehouse/:id" element={<WarehouseForm />} />

                <Route path="/work-order" element={<WorkOrderList />} />
                <Route path="/work-order/new" element={<WorkOrderForm />} />
                <Route path="/work-order/:id" element={<WorkOrderForm />} />

                <Route path="/NewWorkstation" element={<NewWorkstation />} />
                <Route path="/Workstation" element={<Workstation />} />
                <Route path="/Workstation/:id" element={<NewWorkstation />} />

                <Route path="/employee" element={<Employee />} />
                <Route path="/employee/new" element={<EmployeeForm />} />
                <Route path="/employee/:id" element={<EmployeeForm />} />

                <Route path="/user-management" element={<UserManagement />} />
                <Route path="/users/new" element={<UserForm />} />
                <Route path="/users/:id" element={<UserForm />} />
// In your router configuration (e.g., src/App.tsx)

                <Route path="/operations" element={<OperationListing />} />
                <Route path="/operation/new" element={<OperationQuickAdd />} />
                <Route path="/operation/:id" element={<OperationQuickAdd />} />
                <Route path="/operation/:id/edit" element={<OperationQuickAdd />} />
                <Route path="/operations/:id" element={<RedirectTo to={(id) => `/operation/${id}`} />} />

                <Route path="/user/create" element={<UserCreate />} />
                <Route path="/user/roles/:id" element={<UserRoles />} />

                <Route path="/role" element={<RoleList />} />
                <Route path="/role/:id" element={<RoleForm />} />
                <Route path="/role/permissions/:roleId" element={<ModulePermissions />} />

                <Route path="/uom" element={<UOMList />} />
                <Route path="/uom/new" element={<UOMForm />} />
                <Route path="/uom/:id" element={<UOMForm />} />

                <Route path="/CompanyAccountingSetup" element={<InputShowcase />} />
                <Route path="/supplier-bills/new" element={<SupplierBillForm />} />

                <Route path="/quality-inspection" element={<QualityInspectionList />} />
                <Route path="/quality-inspection/new" element={<QualityInspectionForm />} />
                <Route path="/quality-inspection/:id" element={<QualityInspectionForm />} />

                <Route path="/bank-details" element={<BankDetailsForm />} />
                <Route path="/bom" element={<BOMPage />} />
                <Route path="/bom/new" element={<NewBOMPage />} />
                <Route path="/bom/:id" element={<NewBOMPage />} />

                <Route path="/settings" element={<Settings />} />
              </Route>
            </Routes>
 
            <ChatBot />
          </BrowserRouter>
        </FormStateProvider>
      </ModuleProvider>
    </AdminThemeProvider>
  );
}

export default App;