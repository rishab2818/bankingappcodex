import React, { useState, useMemo, useEffect } from 'react';
import {
  Container,
  Box,
  Typography,
  TextField,
  Grid,
  Paper,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  Button,
  Stack,
  Divider,
} from '@mui/material';

function computeFlatLoanSchedule(principal, annualRatePct, months, payments) {
  const P = Number(principal) || 0;
  const r = Number(annualRatePct) || 0;
  const n = Number(months) || 0;

  if (P <= 0 || n <= 0 || r < 0) {
    return { rows: [], monthlyInterest: 0, totalInterest: 0, totalPrincipal: 0 };
  }

  const monthlyInterest = P * (r / 100) / 12;
  let remaining = P;
  const rows = [];
  let totalInterest = 0;
  let totalPrincipal = 0;

  for (let i = 0; i < n; i += 1) {
    const month = i + 1;
    const openingPrincipal = remaining;

    const rawPayment = payments[i] ?? 0;
    const payment = Number(rawPayment) || 0;

    if (openingPrincipal <= 0) {
      rows.push({
        month,
        openingPrincipal: 0,
        payment,
        interestPortion: 0,
        principalPortion: 0,
        closingPrincipal: 0,
      });
      continue;
    }

    const interestDue = monthlyInterest;
    const interestPortion = Math.min(interestDue, Math.max(payment, 0));
    const principalPortion = Math.min(
      Math.max(payment - interestPortion, 0),
      openingPrincipal,
    );

    const closingPrincipal = Number((openingPrincipal - principalPortion).toFixed(2));

    totalInterest += interestPortion;
    totalPrincipal += principalPortion;

    rows.push({
      month,
      openingPrincipal: Number(openingPrincipal.toFixed(2)),
      payment: Number(payment.toFixed(2)),
      interestPortion: Number(interestPortion.toFixed(2)),
      principalPortion: Number(principalPortion.toFixed(2)),
      closingPrincipal,
    });

    remaining = closingPrincipal;
  }

  return {
    rows,
    monthlyInterest,
    totalInterest,
    totalPrincipal,
  };
}

export default function App() {
  const [principal, setPrincipal] = useState('40000');
  const [annualRate, setAnnualRate] = useState('12');
  const [months, setMonths] = useState(6);
  const [payments, setPayments] = useState([]);

  // Normalize payments length & default suggestion (principal/tenure + monthly interest)
  useEffect(() => {
    setPayments((prev) => {
      const n = Number(months) || 0;
      if (n <= 0) {
        return [];
      }
      const P = Number(principal) || 0;
      const r = Number(annualRate) || 0;
      const mi = P * (r / 100) / 12;
      const basePrincipal = n > 0 ? P / n : 0;
      const suggested = basePrincipal + mi;

      const next = [...prev];
      while (next.length < n) {
        next.push(Number.isFinite(suggested) ? Number(suggested.toFixed(2)) : 0);
      }
      if (next.length > n) {
        next.length = n;
      }
      return next;
    });
  }, [months, principal, annualRate]);

  const schedule = useMemo(
    () => computeFlatLoanSchedule(principal, annualRate, months, payments),
    [principal, annualRate, months, payments],
  );

  const { rows, monthlyInterest, totalInterest, totalPrincipal } = schedule;

  const handlePaymentChange = (index, value) => {
    setPayments((prev) => {
      const next = [...prev];
      const v = value === '' ? '' : Number(value);
      next[index] = v;
      return next;
    });
  };

  const handleResetPayments = () => {
    setPayments([]);
  };

  const handleMonthsChange = (e) => {
    const v = Number(e.target.value) || 0;
    setMonths(v);
  };

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Paper elevation={3} sx={{ p: 3 }}>
        <Typography variant="h5" gutterBottom>
          Flat Interest Loan Calculator
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          Flat interest model: monthly interest is computed on original principal.
          Each month, payment first clears interest, and any extra reduces principal.
        </Typography>

        <Grid container spacing={2} sx={{ mb: 3 }}>
          <Grid item xs={12} md={3}>
            <TextField
              fullWidth
              label="Principal"
              type="number"
              value={principal}
              onChange={(e) => setPrincipal(e.target.value)}
              size="small"
            />
          </Grid>
          <Grid item xs={12} md={3}>
            <TextField
              fullWidth
              label="Interest p.a. (%)"
              type="number"
              value={annualRate}
              onChange={(e) => setAnnualRate(e.target.value)}
              size="small"
            />
          </Grid>
          <Grid item xs={12} md={3}>
            <TextField
              fullWidth
              label="Tenure (months)"
              type="number"
              value={months}
              onChange={handleMonthsChange}
              size="small"
              inputProps={{ min: 1 }}
            />
          </Grid>
          <Grid item xs={12} md={3}>
            <Stack spacing={1}>
              <Typography variant="body2">
                Monthly Interest:&nbsp;
                <strong>{monthlyInterest.toFixed(2)}</strong>
              </Typography>
              <Button variant="outlined" size="small" onClick={handleResetPayments}>
                Reset Payments to Suggested
              </Button>
            </Stack>
          </Grid>
        </Grid>

        <Divider sx={{ mb: 2 }} />

        {rows.length === 0 ? (
          <Typography variant="body2">
            Enter principal, interest rate and tenure to see the schedule.
          </Typography>
        ) : (
          <>
            <Box sx={{ mb: 2 }}>
              <Typography variant="body2">
                <strong>Total Principal Paid:</strong>&nbsp;
                {totalPrincipal.toFixed(2)}
                &nbsp;&nbsp;|&nbsp;&nbsp;
                <strong>Total Interest Paid:</strong>&nbsp;
                {totalInterest.toFixed(2)}
                &nbsp;&nbsp;|&nbsp;&nbsp;
                <strong>Final Closing Principal:</strong>&nbsp;
                {rows[rows.length - 1].closingPrincipal.toFixed(2)}
              </Typography>
            </Box>

            <Box sx={{ overflowX: 'auto' }}>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell align="right">Month</TableCell>
                    <TableCell align="right">Opening Principal</TableCell>
                    <TableCell align="right">Monthly Interest</TableCell>
                    <TableCell align="right">Amount Paid</TableCell>
                    <TableCell align="right">Interest Portion</TableCell>
                    <TableCell align="right">Principal Portion</TableCell>
                    <TableCell align="right">Closing Principal</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {rows.map((row, idx) => (
                    <TableRow key={row.month}>
                      <TableCell align="right">{row.month}</TableCell>
                      <TableCell align="right">
                        {row.openingPrincipal.toFixed(2)}
                      </TableCell>
                      <TableCell align="right">
                        {monthlyInterest.toFixed(2)}
                      </TableCell>
                      <TableCell align="right">
                        <TextField
                          variant="standard"
                          type="number"
                          value={payments[idx]}
                          onChange={(e) => handlePaymentChange(idx, e.target.value)}
                          inputProps={{ style: { textAlign: 'right' } }}
                        />
                      </TableCell>
                      <TableCell align="right">
                        {row.interestPortion.toFixed(2)}
                      </TableCell>
                      <TableCell align="right">
                        {row.principalPortion.toFixed(2)}
                      </TableCell>
                      <TableCell align="right">
                        {row.closingPrincipal.toFixed(2)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Box>
          </>
        )}
      </Paper>
    </Container>
  );
}
