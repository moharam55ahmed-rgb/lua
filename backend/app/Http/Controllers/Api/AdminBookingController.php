<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Booking;
use App\Support\LuaDataTransformer;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class AdminBookingController extends Controller
{
    private function filteredQuery(Request $request): Builder
    {
        $status = $request->query('status');
        $from = trim((string) $request->query('from', ''));
        $to = trim((string) $request->query('to', ''));
        $dateBy = $request->query('date_by') === 'created_at' ? 'created_at' : 'pickup_date';

        $query = Booking::latest('id');

        if ($status && $status !== 'all') {
            $query->where('status', $status);
        }

        if ($from !== '') {
            if ($dateBy === 'created_at') {
                $query->whereDate('created_at', '>=', $from);
            } else {
                $query->where('pickup_date', '>=', $from);
            }
        }

        if ($to !== '') {
            if ($dateBy === 'created_at') {
                $query->whereDate('created_at', '<=', $to);
            } else {
                $query->where('pickup_date', '<=', $to);
            }
        }

        return $query;
    }

    public function index(Request $request): JsonResponse
    {
        $items = $this->filteredQuery($request)
            ->get()
            ->map(fn ($b) => LuaDataTransformer::transformBooking($b))
            ->values()
            ->all();

        return response()->json(['items' => $items]);
    }

    public function export(Request $request): Response
    {
        $format = strtolower((string) $request->query('format', 'xls')) === 'csv' ? 'csv' : 'xls';
        $from = preg_replace('/[^0-9\-]/', '', (string) $request->query('from', ''));
        $to = preg_replace('/[^0-9\-]/', '', (string) $request->query('to', ''));
        $bookings = $this->filteredQuery($request)->get();

        $statusLabels = [
            'pending' => 'قيد المراجعة',
            'confirmed' => 'مؤكد',
            'completed' => 'مكتمل',
            'cancelled' => 'ملغي',
        ];

        $headers = [
            'المرجع',
            'تاريخ الطلب',
            'اسم العميل',
            'الجوال',
            'البريد الإلكتروني',
            'السيارة',
            'المدينة',
            'نقطة الاستلام',
            'تاريخ الاستلام',
            'تاريخ التسليم',
            'الأيام',
            'سائق خاص',
            'الإضافات',
            'طريقة الدفع',
            'كود الكوبون',
            'الخصم (ر.س)',
            'المجموع الفرعي (ر.س)',
            'الضريبة (ر.س)',
            'الإجمالي (ر.س)',
            'مبلغ الضمان (ر.س)',
            'الحالة',
            'ملاحظات العميل',
            'ملاحظات الإدارة',
        ];

        $suffix = ($from || $to)
            ? '_' . ($from ?: 'start') . '_to_' . ($to ?: 'end')
            : '_' . now()->format('Y-m-d');

        if ($format === 'csv') {
            $fh = fopen('php://temp', 'r+');
            fwrite($fh, "\xEF\xBB\xBF");
            fputcsv($fh, $headers);
            foreach ($bookings as $b) {
                $addonsText = collect($b->addons ?? [])
                    ->map(fn ($a) => is_array($a) ? ($a['title'] ?? ($a['id'] ?? '')) : (string) $a)
                    ->filter()
                    ->implode(' + ');

                fputcsv($fh, [
                    $b->reference,
                    optional($b->created_at)->format('Y-m-d H:i') ?? '',
                    $b->customer_name,
                    $b->customer_phone,
                    $b->customer_email ?? '',
                    $b->vehicle_name,
                    $b->city,
                    $b->pickup_location ?? '',
                    $b->pickup_date,
                    $b->dropoff_date,
                    (int) $b->days,
                    $b->with_chauffeur ? 'نعم' : 'لا',
                    $addonsText,
                    strtoupper((string) $b->payment_method),
                    $b->coupon_code ?? '',
                    (int) ($b->discount_amount ?? 0),
                    (int) $b->subtotal,
                    (int) $b->vat,
                    (int) $b->total,
                    (int) $b->deposit,
                    $statusLabels[$b->status] ?? $b->status,
                    $b->notes ?? '',
                    $b->admin_notes ?? '',
                ]);
            }
            rewind($fh);
            $csv = (string) stream_get_contents($fh);
            fclose($fh);

            return response($csv, 200, [
                'Content-Type' => 'text/csv; charset=UTF-8',
                'Content-Disposition' => 'attachment; filename="lua-bookings' . $suffix . '.csv"',
                'Access-Control-Expose-Headers' => 'Content-Disposition',
            ]);
        }

        $xmlEsc = static fn ($val): string => htmlspecialchars((string) $val, ENT_XML1 | ENT_QUOTES, 'UTF-8');

        $rowsXml = '';
        $rowsXml .= '<Row ss:Height="26">';
        foreach ($headers as $h) {
            $rowsXml .= '<Cell ss:StyleID="Header"><Data ss:Type="String">' . $xmlEsc($h) . '</Data></Cell>';
        }
        $rowsXml .= '</Row>' . "\n";

        $sumDiscount = 0;
        $sumSubtotal = 0;
        $sumVat = 0;
        $sumTotal = 0;
        $sumDays = 0;

        foreach ($bookings as $idx => $b) {
            $style = ($idx % 2 === 1) ? 'AltRow' : 'Row';
            $numStyle = ($idx % 2 === 1) ? 'AltNum' : 'Num';
            $addonsText = collect($b->addons ?? [])
                ->map(fn ($a) => is_array($a) ? ($a['title'] ?? ($a['id'] ?? '')) : (string) $a)
                ->filter()
                ->implode(' + ');

            $discount = (int) ($b->discount_amount ?? 0);
            $subtotal = (int) $b->subtotal;
            $vat = (int) $b->vat;
            $total = (int) $b->total;
            $days = (int) $b->days;

            $sumDiscount += $discount;
            $sumSubtotal += $subtotal;
            $sumVat += $vat;
            $sumTotal += $total;
            $sumDays += $days;

            $cells = [
                ['t' => 'String', 'v' => $b->reference, 's' => $style],
                ['t' => 'String', 'v' => optional($b->created_at)->format('Y-m-d H:i') ?? '', 's' => $style],
                ['t' => 'String', 'v' => $b->customer_name, 's' => $style],
                ['t' => 'String', 'v' => $b->customer_phone, 's' => $style],
                ['t' => 'String', 'v' => $b->customer_email ?? '', 's' => $style],
                ['t' => 'String', 'v' => $b->vehicle_name, 's' => $style],
                ['t' => 'String', 'v' => $b->city, 's' => $style],
                ['t' => 'String', 'v' => $b->pickup_location ?? '', 's' => $style],
                ['t' => 'String', 'v' => $b->pickup_date, 's' => $style],
                ['t' => 'String', 'v' => $b->dropoff_date, 's' => $style],
                ['t' => 'Number', 'v' => $days, 's' => $numStyle],
                ['t' => 'String', 'v' => $b->with_chauffeur ? 'نعم' : 'لا', 's' => $style],
                ['t' => 'String', 'v' => $addonsText, 's' => $style],
                ['t' => 'String', 'v' => strtoupper((string) $b->payment_method), 's' => $style],
                ['t' => 'String', 'v' => $b->coupon_code ?? '', 's' => $style],
                ['t' => 'Number', 'v' => $discount, 's' => $numStyle],
                ['t' => 'Number', 'v' => $subtotal, 's' => $numStyle],
                ['t' => 'Number', 'v' => $vat, 's' => $numStyle],
                ['t' => 'Number', 'v' => $total, 's' => $numStyle],
                ['t' => 'Number', 'v' => (int) $b->deposit, 's' => $numStyle],
                ['t' => 'String', 'v' => $statusLabels[$b->status] ?? $b->status, 's' => $style],
                ['t' => 'String', 'v' => $b->notes ?? '', 's' => $style],
                ['t' => 'String', 'v' => $b->admin_notes ?? '', 's' => $style],
            ];

            $rowsXml .= '<Row ss:Height="22">';
            foreach ($cells as $cell) {
                $rowsXml .= '<Cell ss:StyleID="' . $cell['s'] . '"><Data ss:Type="' . $cell['t'] . '">' . $xmlEsc($cell['v']) . '</Data></Cell>';
            }
            $rowsXml .= '</Row>' . "\n";
        }

        // Totals Summary Row
        $rowsXml .= '<Row ss:Height="24">';
        for ($i = 0; $i < count($headers); $i++) {
            if ($i === 0) {
                $rowsXml .= '<Cell ss:StyleID="TotalLabel"><Data ss:Type="String">' . $xmlEsc('الإجمالي الكلي (' . $bookings->count() . ' حجز)') . '</Data></Cell>';
            } elseif ($i === 10) {
                $rowsXml .= '<Cell ss:StyleID="TotalNum"><Data ss:Type="Number">' . $sumDays . '</Data></Cell>';
            } elseif ($i === 15) {
                $rowsXml .= '<Cell ss:StyleID="TotalNum"><Data ss:Type="Number">' . $sumDiscount . '</Data></Cell>';
            } elseif ($i === 16) {
                $rowsXml .= '<Cell ss:StyleID="TotalNum"><Data ss:Type="Number">' . $sumSubtotal . '</Data></Cell>';
            } elseif ($i === 17) {
                $rowsXml .= '<Cell ss:StyleID="TotalNum"><Data ss:Type="Number">' . $sumVat . '</Data></Cell>';
            } elseif ($i === 18) {
                $rowsXml .= '<Cell ss:StyleID="TotalNum"><Data ss:Type="Number">' . $sumTotal . '</Data></Cell>';
            } else {
                $rowsXml .= '<Cell ss:StyleID="TotalLabel"><Data ss:Type="String"></Data></Cell>';
            }
        }
        $rowsXml .= '</Row>' . "\n";

        $xml = <<<XML
<?xml version="1.0" encoding="UTF-8"?>
<?mso-application progid="Excel.Sheet"?>
<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet"
 xmlns:o="urn:schemas-microsoft-com:office:office"
 xmlns:x="urn:schemas-microsoft-com:office:excel"
 xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet"
 xmlns:html="http://www.w3.org/TR/REC-html40">
 <Styles>
  <Style ss:ID="Default" ss:Name="Normal">
   <Alignment ss:Vertical="Center" ss:ReadingOrder="RightToLeft"/>
   <Font ss:FontName="Tahoma" ss:Size="10" ss:Color="#231327"/>
  </Style>
  <Style ss:ID="Header">
   <Alignment ss:Horizontal="Center" ss:Vertical="Center" ss:WrapText="1" ss:ReadingOrder="RightToLeft"/>
   <Borders>
    <Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="2" ss:Color="#F9CC10"/>
   </Borders>
   <Font ss:FontName="Tahoma" ss:Size="10" ss:Bold="1" ss:Color="#FFFFFF"/>
   <Interior ss:Color="#321537" ss:Pattern="Solid"/>
  </Style>
  <Style ss:ID="Row">
   <Alignment ss:Horizontal="Right" ss:Vertical="Center" ss:ReadingOrder="RightToLeft"/>
   <Borders>
    <Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#E8DFEC"/>
   </Borders>
  </Style>
  <Style ss:ID="AltRow">
   <Alignment ss:Horizontal="Right" ss:Vertical="Center" ss:ReadingOrder="RightToLeft"/>
   <Interior ss:Color="#FAF8FC" ss:Pattern="Solid"/>
   <Borders>
    <Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#E8DFEC"/>
   </Borders>
  </Style>
  <Style ss:ID="Num">
   <Alignment ss:Horizontal="Center" ss:Vertical="Center"/>
   <NumberFormat ss:Format="#,##0"/>
   <Borders>
    <Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#E8DFEC"/>
   </Borders>
  </Style>
  <Style ss:ID="AltNum">
   <Alignment ss:Horizontal="Center" ss:Vertical="Center"/>
   <NumberFormat ss:Format="#,##0"/>
   <Interior ss:Color="#FAF8FC" ss:Pattern="Solid"/>
   <Borders>
    <Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#E8DFEC"/>
   </Borders>
  </Style>
  <Style ss:ID="TotalLabel">
   <Alignment ss:Horizontal="Right" ss:Vertical="Center" ss:ReadingOrder="RightToLeft"/>
   <Font ss:FontName="Tahoma" ss:Size="10" ss:Bold="1" ss:Color="#321537"/>
   <Interior ss:Color="#FDF6D8" ss:Pattern="Solid"/>
  </Style>
  <Style ss:ID="TotalNum">
   <Alignment ss:Horizontal="Center" ss:Vertical="Center"/>
   <Font ss:FontName="Tahoma" ss:Size="10" ss:Bold="1" ss:Color="#321537"/>
   <NumberFormat ss:Format="#,##0"/>
   <Interior ss:Color="#FDF6D8" ss:Pattern="Solid"/>
  </Style>
 </Styles>
 <Worksheet ss:Name="طلبات الحجز" ss:RightToLeft="1">
  <Table>
   <Column ss:Width="115"/>
   <Column ss:Width="110"/>
   <Column ss:Width="135"/>
   <Column ss:Width="115"/>
   <Column ss:Width="145"/>
   <Column ss:Width="135"/>
   <Column ss:Width="85"/>
   <Column ss:Width="160"/>
   <Column ss:Width="90"/>
   <Column ss:Width="90"/>
   <Column ss:Width="55"/>
   <Column ss:Width="75"/>
   <Column ss:Width="170"/>
   <Column ss:Width="85"/>
   <Column ss:Width="95"/>
   <Column ss:Width="85"/>
   <Column ss:Width="95"/>
   <Column ss:Width="85"/>
   <Column ss:Width="95"/>
   <Column ss:Width="95"/>
   <Column ss:Width="90"/>
   <Column ss:Width="180"/>
   <Column ss:Width="180"/>
   {$rowsXml}
  </Table>
 </Worksheet>
</Workbook>
XML;

        return response($xml, 200, [
            'Content-Type' => 'application/vnd.ms-excel; charset=UTF-8',
            'Content-Disposition' => 'attachment; filename="lua-bookings' . $suffix . '.xls"',
            'Access-Control-Expose-Headers' => 'Content-Disposition',
        ]);
    }

    public function update(Request $request, Booking $booking): JsonResponse
    {
        $data = $request->validate([
            'status' => 'required|string|in:pending,confirmed,completed,cancelled',
            'admin_notes' => 'nullable|string|max:2000',
        ]);

        $booking->update([
            'status' => $data['status'],
            'admin_notes' => $data['admin_notes'] ?? $booking->admin_notes,
        ]);

        return response()->json([
            'item' => LuaDataTransformer::transformBooking($booking->fresh()),
        ]);
    }

    public function destroy(Booking $booking): JsonResponse
    {
        $booking->delete();

        return response()->json(['message' => 'تم حذف الحجز بنجاح.']);
    }
}
