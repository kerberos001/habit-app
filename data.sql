
INSERT INTO core.i18n_dictionary (key_path, locale, translation) VALUES
                                                                     ('menu.home', 'es', 'Inicio'),
                                                                     ('menu.properties_and_units', 'es', 'Propiedades y Unidades'),
                                                                     ('menu.bulk_processes_and_billing', 'es', 'Procesos Masivos y Facturación'),
                                                                     ('menu.reservations_and_common_areas', 'es', 'Reservas y Áreas Comunes'),
                                                                     ('menu.reconciliation_and_payments', 'es', 'Conciliación y Pagos'),
                                                                     ('menu.assemblies_and_sanctions', 'es', 'Asambleas y Sanciones'),
                                                                     ('menu.system_audit', 'es', 'Auditoría del Sistema'),
                                                                     ('menu.configuration', 'es', 'Configuración'),
                                                                     ('menu.support', 'es', 'Soporte');


INSERT INTO core.i18n_dictionary (key_path, locale, translation) VALUES
                                                                     ('menu.home', 'en', 'Home'),
                                                                     ('menu.properties_and_units', 'en', 'Properties and Units'),
                                                                     ('menu.bulk_processes_and_billing', 'en', 'Bulk Processes and Billing'),
                                                                     ('menu.reservations_and_common_areas', 'en', 'Reservations and Common Areas'),
                                                                     ('menu.reconciliation_and_payments', 'en', 'Reconciliation and Payments'),
                                                                     ('menu.assemblies_and_sanctions', 'en', 'Assemblies and Sanctions'),
                                                                     ('menu.system_audit', 'en', 'System Audit'),
                                                                     ('menu.configuration', 'en', 'Configuration'),
                                                                     ('menu.support', 'en', 'Support');


INSERT INTO auth.permissions (screen_key, access_level) VALUES
                                                            ('menu.home', 'WRITE'),
                                                            ('menu.properties_and_units', 'WRITE'),
                                                            ('menu.bulk_processes_and_billing', 'WRITE'),
                                                            ('menu.reservations_and_common_areas', 'WRITE'),
                                                            ('menu.reconciliation_and_payments', 'WRITE'),
                                                            ('menu.assemblies_and_sanctions', 'WRITE'),
                                                            ('menu.system_audit', 'WRITE'),
                                                            ('menu.configuration', 'WRITE'),
                                                            ('menu.support', 'WRITE');




INSERT INTO core.i18n_dictionary (key_path, locale, translation) VALUES
-- Encabezados principales
('dashboard.main_area_title', 'es', 'MAIN DASHBOARD AREA'),
('dashboard.trend_chart_title', 'es', 'Tendencia: Ingresos vs Cartera Vencida (Últimos 6 Meses)'),
('dashboard.revenue_distribution_chart_title', 'es', 'Distribución de Ingresos'),
('dashboard.justified_absences_title', 'es', 'Faltas Justificadas por Verificar'),
('dashboard.recent_audit_logs_title', 'es', 'Últimos Logs de Auditoría'),

-- Tarjetas de métricas (KPIs)
('dashboard.kpi.monthly_collection_rate', 'es', 'Recaudación del Mes (%)'),
('dashboard.kpi.total_occupancy', 'es', 'Ocupación Total'),
('dashboard.kpi.tenants_vs_owners', 'es', 'Arrendatarios vs Propietarios'),
('dashboard.kpi.batch_process_status', 'es', 'Estado de Procesos Batch'),

-- Etiquetas de los gráficos
('dashboard.chart.owners', 'es', 'Propietarios'),
('dashboard.chart.tenants', 'es', 'Arrendatarios'),
('dashboard.chart.complete', 'es', 'COMPLETE'),
('dashboard.chart.fee_collection', 'es', 'Alícuotas'),
('dashboard.chart.reservations', 'es', 'Reservas'),
('dashboard.chart.extraordinary_fees', 'es', 'Extraordinarios'),
('dashboard.chart.fines', 'es', 'Multas'),

-- Botones y acciones comunes
('dashboard.action.verify', 'es', 'Verificar'),
('dashboard.action.view_list', 'es', 'List');



INSERT INTO core.i18n_dictionary (key_path, locale, translation) VALUES
-- Encabezados principales
('dashboard.main_area_title', 'en', 'MAIN DASHBOARD AREA'),
('dashboard.trend_chart_title', 'en', 'Trend: Revenue vs Overdue Portfolio (Last 6 Months)'),
('dashboard.revenue_distribution_chart_title', 'en', 'Revenue Distribution'),
('dashboard.justified_absences_title', 'en', 'Justified Absences to Verify'),
('dashboard.recent_audit_logs_title', 'en', 'Recent Audit Logs'),

-- Tarjetas de métricas (KPIs)
('dashboard.kpi.monthly_collection_rate', 'en', 'Monthly Collection Rate (%)'),
('dashboard.kpi.total_occupancy', 'en', 'Total Occupancy'),
('dashboard.kpi.tenants_vs_owners', 'en', 'Tenants vs Owners'),
('dashboard.kpi.batch_process_status', 'en', 'Batch Process Status'),

-- Etiquetas de los gráficos
('dashboard.chart.owners', 'en', 'Owners'),
('dashboard.chart.tenants', 'en', 'Tenants'),
('dashboard.chart.complete', 'en', 'COMPLETE'),
('dashboard.chart.fee_collection', 'en', 'Maintenance Fees'),
('dashboard.chart.reservations', 'en', 'Reservations'),
('dashboard.chart.extraordinary_fees', 'en', 'Extraordinary Fees'),
('dashboard.chart.fines', 'en', 'Fines'),

-- Botones y acciones comunes
('dashboard.action.verify', 'en', 'Verify'),
('dashboard.action.view_list', 'en', 'List');



INSERT INTO core.i18n_dictionary (key_path, locale, translation) VALUES 
('properties.delete_modal.title', 'en', 'Delete Resident?'),
('properties.delete_modal.title', 'es', '¿Eliminar residente?'),

('properties.delete_modal.confirmation_prefix', 'en', 'Are you sure you want to delete '),
('properties.delete_modal.confirmation_prefix', 'es', '¿Estás seguro de que deseas eliminar a '),

('properties.delete_modal.confirmation_suffix', 'en', '? This action cannot be undone and all associated data for this resident will be permanently removed from the system.'),
('properties.delete_modal.confirmation_suffix', 'es', '? Esta acción no se puede deshacer y todos los datos asociados a este residente se eliminarán permanentemente del sistema.'),

('properties.delete_modal.btn_cancel', 'en', 'Cancel'),
('properties.delete_modal.btn_cancel', 'es', 'Cancelar'),

('properties.delete_modal.btn_confirm', 'en', 'Delete Resident'),
('properties.delete_modal.btn_confirm', 'es', 'Eliminar residente');


INSERT INTO core.i18n_dictionary (key_path, locale, translation) VALUES 
-- Título del modal
('properties.edit_modal.title', 'en', 'Edit Resident Info'),
('properties.edit_modal.title', 'es', 'Editar información del residente'),

-- Nombre (First Name)
('properties.edit_modal.label_first_name', 'en', 'First Name'),
('properties.edit_modal.label_first_name', 'es', 'Nombre'),
('properties.edit_modal.placeholder_first_name', 'en', 'First Name'),
('properties.edit_modal.placeholder_first_name', 'es', 'Nombre'),

-- Apellido (Last Name)
('properties.edit_modal.label_last_name', 'en', 'Last Name'),
('properties.edit_modal.label_last_name', 'es', 'Apellido'),
('properties.edit_modal.placeholder_last_name', 'en', 'Last Name'),
('properties.edit_modal.placeholder_last_name', 'es', 'Apellido'),

-- Documento de Identidad (Document ID)
('properties.edit_modal.label_document_id', 'en', 'Document ID'),
('properties.edit_modal.label_document_id', 'es', 'Documento de identidad'),
('properties.edit_modal.placeholder_document_id', 'en', 'Document ID'),
('properties.edit_modal.placeholder_document_id', 'es', 'Documento de identidad'),

-- Teléfono (Phone Number)
('properties.edit_modal.label_phone', 'en', 'Phone Number'),
('properties.edit_modal.label_phone', 'es', 'Número de teléfono'),
('properties.edit_modal.placeholder_phone', 'en', 'Phone'),
('properties.edit_modal.placeholder_phone', 'es', 'Teléfono'),

-- Tipo de Residente (Resident Type)
('properties.edit_modal.label_resident_type', 'en', 'Resident Type'),
('properties.edit_modal.label_resident_type', 'es', 'Tipo de residente'),
('properties.edit_modal.option_tenant', 'en', 'Tenant'),
('properties.edit_modal.option_tenant', 'es', 'Arrendatario'),
('properties.edit_modal.option_owner', 'en', 'Owner'),
('properties.edit_modal.option_owner', 'es', 'Propietario'),

-- Botones de Acción
('properties.edit_modal.btn_cancel', 'en', 'Cancel'),
('properties.edit_modal.btn_cancel', 'es', 'Cancelar'),
('properties.edit_modal.btn_save', 'en', 'Save Changes'),
('properties.edit_modal.btn_save', 'es', 'Guardar cambios');



INSERT INTO core.i18n_dictionary (key_path, locale, translation) VALUES 
-- Título del modal
('properties.add_modal.title', 'en', 'Add New Resident'),
('properties.add_modal.title', 'es', 'Agregar nuevo residente'),

-- Nombre (First Name)
('properties.add_modal.label_first_name', 'en', 'First Name'),
('properties.add_modal.label_first_name', 'es', 'Nombre'),
('properties.add_modal.placeholder_first_name', 'en', 'First Name'),
('properties.add_modal.placeholder_first_name', 'es', 'Nombre'),

-- Apellido (Last Name)
('properties.add_modal.label_last_name', 'en', 'Last Name'),
('properties.add_modal.label_last_name', 'es', 'Apellido'),
('properties.add_modal.placeholder_last_name', 'en', 'Last Name'),
('properties.add_modal.placeholder_last_name', 'es', 'Apellido'),

-- Documento de Identidad (Document ID)
('properties.add_modal.label_document_id', 'en', 'Document ID'),
('properties.add_modal.label_document_id', 'es', 'Documento de identidad'),
('properties.add_modal.placeholder_document_id', 'en', 'Document ID'),
('properties.add_modal.placeholder_document_id', 'es', 'Documento de identidad'),

-- Teléfono (Phone Number)
('properties.add_modal.label_phone', 'en', 'Phone Number'),
('properties.add_modal.label_phone', 'es', 'Número de teléfono'),
('properties.add_modal.placeholder_phone', 'en', 'Phone'),
('properties.add_modal.placeholder_phone', 'es', 'Teléfono'),

-- Tipo de Residente (Resident Type)
('properties.add_modal.label_resident_type', 'en', 'Resident Type'),
('properties.add_modal.label_resident_type', 'es', 'Tipo de residente'),
('properties.add_modal.placeholder_resident_type', 'en', 'Select Type'),
('properties.add_modal.placeholder_resident_type', 'es', 'Seleccione tipo'),
('properties.add_modal.option_tenant', 'en', 'Tenant'),
('properties.add_modal.option_tenant', 'es', 'Arrendatario'),
('properties.add_modal.option_owner', 'en', 'Owner'),
('properties.add_modal.option_owner', 'es', 'Propietario'),

-- Botones de Acción
('properties.add_modal.btn_cancel', 'en', 'Cancel'),
('properties.add_modal.btn_cancel', 'es', 'Cancelar'),
('properties.add_modal.btn_submit', 'en', 'Add Resident'),
('properties.add_modal.btn_submit', 'es', 'Agregar residente');


INSERT INTO core.i18n_dictionary (key_path, locale, translation) VALUES 
-- Pestañas Superiores
('properties.residents_view.tab_residents', 'en', 'Residents'),
('properties.residents_view.tab_residents', 'es', 'Residentes'),
('properties.residents_view.tab_units', 'en', 'Residential Units'),
('properties.residents_view.tab_units', 'es', 'Unidades residenciales'),
('properties.residents_view.tab_assignments', 'en', 'Unit Assignments'),
('properties.residents_view.tab_assignments', 'es', 'Asignaciones de unidades'),

-- Estados de las Pestañas
('properties.residents_view.tab_status_active', 'en', 'Active'),
('properties.residents_view.tab_status_active', 'es', 'Activo'),
('properties.residents_view.tab_status_inactive', 'en', 'Inactive'),
('properties.residents_view.tab_status_inactive', 'es', 'Inactivo'),

-- Filtros y Buscador
('properties.residents_view.search_placeholder', 'en', 'Search residents...'),
('properties.residents_view.search_placeholder', 'es', 'Buscar residentes...'),
('properties.residents_view.filter_type', 'en', 'Type'),
('properties.residents_view.filter_type', 'es', 'Tipo'),
('properties.residents_view.filter_status', 'en', 'Status'),
('properties.residents_view.filter_status', 'es', 'Estado'),

-- Botón Agregar
('properties.residents_view.btn_add_resident', 'en', 'Add Resident'),
('properties.residents_view.btn_add_resident', 'es', 'Agregar residente'),

-- Cabeceras de la Tabla
('properties.residents_view.th_first_name', 'en', 'First Name'),
('properties.residents_view.th_first_name', 'es', 'Nombre'),
('properties.residents_view.th_last_name', 'en', 'Last Name'),
('properties.residents_view.th_last_name', 'es', 'Apellido'),
('properties.residents_view.th_document_id', 'en', 'Document ID'),
('properties.residents_view.th_document_id', 'es', 'Documento de identidad'),
('properties.residents_view.th_phone', 'en', 'Phone'),
('properties.residents_view.th_phone', 'es', 'Teléfono'),
('properties.residents_view.th_resident_type', 'en', 'Resident Type'),
('properties.residents_view.th_resident_type', 'es', 'Tipo de residente'),
('properties.residents_view.th_actions', 'en', 'Actions'),
('properties.residents_view.th_actions', 'es', 'Acciones'),

-- Valores Dinámicos de la Tabla (Tipos de Residente en vista)
('properties.residents_view.type_tenant', 'en', 'Tenant'),
('properties.residents_view.type_tenant', 'es', 'Arrendatario'),
('properties.residents_view.type_owner', 'en', 'Owner'),
('properties.residents_view.type_owner', 'es', 'Propietario'),

-- Acciones de la Fila
('properties.residents_view.action_edit', 'en', 'Edit'),
('properties.residents_view.action_edit', 'es', 'Editar'),
('properties.residents_view.action_delete', 'en', 'Delete'),
('properties.residents_view.action_delete', 'es', 'Eliminar'),

-- Paginación
('properties.residents_view.page_label', 'en', 'Page'),
('properties.residents_view.page_label', 'es', 'Página'),
('properties.residents_view.page_of', 'en', 'of'),
('properties.residents_view.page_of', 'es', 'de');
