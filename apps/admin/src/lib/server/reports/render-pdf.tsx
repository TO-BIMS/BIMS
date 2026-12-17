import 'server-only';

import path from 'node:path';

import { Document, Font, Page, renderToBuffer, StyleSheet, Text, View } from '@react-pdf/renderer';

import { formatPercent, type ReportData, type ReportTable } from './report-data';
import { APPROVAL_LABELS, EMPTY_TABLE_TEXT, footerText, headerRows } from './report-layout';

// Vercel 함수에는 next.config.ts의 outputFileTracingIncludes로 들어간다
Font.register({
  family: 'NotoSansKR',
  src: path.join(process.cwd(), 'src/lib/server/reports/fonts/NotoSansKR-Regular.ttf'),
});
// 한글은 띄어쓰기가 없어도 칸 안에서 줄바꿈한다. 빈 조각을 끼우면 줄 끝에 하이픈이 붙지 않는다
Font.registerHyphenationCallback((word) => [...word].flatMap((char) => [char, '']));

const styles = StyleSheet.create({
  page: { fontFamily: 'NotoSansKR', fontSize: 9, padding: 32, paddingBottom: 48 },
  title: { fontSize: 20, marginBottom: 12 },
  top: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 16 },
  headerRow: { flexDirection: 'row', marginBottom: 2 },
  headerLabel: { width: 60, color: '#666666' },
  approvals: { flexDirection: 'row' },
  approval: { width: 56, borderWidth: 0.5, marginLeft: -0.5 },
  approvalLabel: { textAlign: 'center', padding: 3, borderBottomWidth: 0.5 },
  approvalBlank: { height: 40 },
  section: { fontSize: 13, marginTop: 8, marginBottom: 6 },
  metrics: { flexDirection: 'row', marginBottom: 8 },
  metric: { flex: 1, borderWidth: 0.5, marginRight: -0.5, padding: 6 },
  metricValue: { fontSize: 14 },
  tableTitle: { fontSize: 11, marginBottom: 4 },
  table: { marginBottom: 12 },
  row: { flexDirection: 'row', borderBottomWidth: 0.5, borderLeftWidth: 0.5 },
  headRow: { borderTopWidth: 0.5, backgroundColor: '#eeeeee' },
  cell: { flexBasis: 0, borderRightWidth: 0.5, paddingVertical: 3, paddingHorizontal: 2 },
  empty: { borderWidth: 0.5, borderTopWidth: 0, padding: 8, textAlign: 'center' },
  footnote: { marginTop: 4, color: '#666666' },
  footer: {
    position: 'absolute',
    bottom: 20,
    left: 32,
    right: 32,
    flexDirection: 'row',
    justifyContent: 'space-between',
    fontSize: 8,
    color: '#666666',
  },
});

const Cells = ({ table, cells }: { table: ReportTable; cells: (string | number)[] }) =>
  cells.map((cell, index) => {
    const column = table.columns[index]!;
    return (
      <Text key={index} style={[styles.cell, { flexGrow: column.width }]}>
        {column.percent && typeof cell === 'number' ? formatPercent(cell) : cell}
      </Text>
    );
  });

const Table = ({ table }: { table: ReportTable }) => (
  <View style={styles.table} break={table.newPage}>
    <Text style={styles.tableTitle} minPresenceAhead={40}>
      {table.title}
    </Text>
    <View style={[styles.row, styles.headRow]} wrap={false} fixed>
      <Cells table={table} cells={table.columns.map((column) => column.header)} />
    </View>
    {table.rows.length === 0 && <Text style={styles.empty}>{EMPTY_TABLE_TEXT}</Text>}
    {table.rows.map((cells, index) => (
      <View key={index} style={styles.row} wrap={false}>
        <Cells table={table} cells={cells} />
      </View>
    ))}
    {table.footnote && <Text style={styles.footnote}>{table.footnote}</Text>}
  </View>
);

const Header = ({ data }: { data: ReportData }) => (
  <>
    <Text style={styles.title}>{data.title}</Text>
    <View style={styles.top}>
      <View>
        {headerRows(data).map(([label, value]) => (
          <View key={label} style={styles.headerRow}>
            <Text style={styles.headerLabel}>{label}</Text>
            <Text>{value}</Text>
          </View>
        ))}
      </View>
      <View style={styles.approvals}>
        {APPROVAL_LABELS.map((label) => (
          <View key={label} style={styles.approval}>
            <Text style={styles.approvalLabel}>{label}</Text>
            <View style={styles.approvalBlank} />
          </View>
        ))}
      </View>
    </View>
  </>
);

const ReportDocument = ({ data }: { data: ReportData }) => (
  <Document title={data.title}>
    <Page
      size="A4"
      orientation={data.type === 'MONTHLY_ATTENDANCE' ? 'landscape' : 'portrait'}
      style={styles.page}
    >
      <Header data={data} />
      <Text style={styles.section}>1. 요약</Text>
      <View style={styles.metrics}>
        {data.metrics.map(({ label, value }) => (
          <View key={label} style={styles.metric}>
            <Text>{label}</Text>
            <Text style={styles.metricValue}>{value}</Text>
          </View>
        ))}
      </View>
      <Text style={styles.section}>2. 상세</Text>
      {data.tables.map((table) => (
        <Table key={table.title} table={table} />
      ))}
      <Text style={styles.section} minPresenceAhead={20}>
        3. 특이사항
      </Text>
      <Text>{data.note}</Text>
      <View style={styles.footer} fixed>
        <Text>{footerText(data)}</Text>
        <Text render={({ pageNumber, totalPages }) => `${pageNumber} / ${totalPages}`} />
      </View>
    </Page>
  </Document>
);

export const renderPdf = (data: ReportData) => renderToBuffer(<ReportDocument data={data} />);
