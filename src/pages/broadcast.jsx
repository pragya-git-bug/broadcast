import React, { useState } from 'react';
import {
  Box,
  Container,
  Grid,
  Paper,
  TextField,
  Button,
  Typography,
  AppBar,
  Toolbar,
  Card,
  CardContent,
  Alert,
  Chip,
  Snackbar,
  CircularProgress,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Tabs,
  Tab,
  IconButton,
  LinearProgress,
  Fade,
  FormControl,
  InputLabel,
  Select,
  MenuItem
} from '@mui/material';
import {
  Send as SendIcon,
  ContentCopy as CopyIcon,
  WhatsApp as WhatsAppIcon,
  PhoneAndroid as PhoneIcon,
  CheckCircle as CheckIcon,
  Error as ErrorIcon,
  Code as CodeIcon,
  Add as AddIcon,
  Delete as DeleteIcon,
  Upload as UploadIcon,
  GetApp as DownloadIcon,
  PlayArrow as PlayIcon,
  Pause as PauseIcon
} from '@mui/icons-material';
import { createTheme, ThemeProvider } from '@mui/material/styles';

// Custom theme with WhatsApp-inspired colors
const theme = createTheme({
  palette: {
    primary: {
      main: '#25d366',
      dark: '#128c7e',
    },
    secondary: {
      main: '#075e54',
    },
    background: {
      default: '#f5f7fa',
    },
  },
  typography: {
    h4: {
      fontWeight: 600,
    },
    h6: {
      fontWeight: 600,
    },
  },
  components: {
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 16,
          boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          textTransform: 'none',
          fontWeight: 600,
        },
      },
    },
    MuiTextField: {
      styleOverrides: {
        root: {
          '& .MuiOutlinedInput-root': {
            borderRadius: 12,
          },
        },
      },
    },
  },
});

const Broadcast = () => {
  const [tabValue, setTabValue] = useState(0);
  const [showSplash, setShowSplash] = useState(false);
  const [formData, setFormData] = useState({
    phoneNumberId: '769683752901150',
    accessToken: 'EAAOxUJ6z1AYBPYqOzXZBhevRnNvaTLrSkSK5ORYq2r0Wd0ivMzaEf4KN8kp9T3UTV1orqkZA6rDhLoZC3gxT4FgYaK9p6971JiZCj23XZBAAiWbIZCdYUCqVI71ewXn807duF7o8pXyfPKZAeAypqxQ1Vgmy78w9lD0mhBI7dEZAdX2ZABiEZBqDuLrEjXXfZBmTRVmZBXozpuAgGtYxslKPa1AprArWFWAMVdnK5K1ufZByoBwZDZD',
    templateName: 'hello_world',
    languageCode: 'en_US'
  });

  const [bulkRecipients, setBulkRecipients] = useState([
    { id: 1, number: '917409471762', name: 'John Doe', status: 'pending' },
    { id: 2, number: '919876543210', name: 'Jane Smith', status: 'pending' }
  ]);

  const [singleRecipient, setSingleRecipient] = useState({
    recipientNumber: '917409471762'
  });
  
  const [response, setResponse] = useState(null);
  const [loading, setLoading] = useState(false);
  const [bulkLoading, setBulkLoading] = useState(false);
  const [error, setError] = useState(null);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const [addRecipientDialog, setAddRecipientDialog] = useState(false);
  const [newRecipient, setNewRecipient] = useState({ number: '', name: '' });
  const [bulkProgress, setBulkProgress] = useState(0);
  const [bulkResults, setBulkResults] = useState([]);
  const [pauseBulk, setPauseBulk] = useState(false);

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSingleRecipientChange = (e) => {
    setSingleRecipient({
      ...singleRecipient,
      [e.target.name]: e.target.value
    });
  };

  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
  };

  // Fast2SMS WhatsApp API configuration
  const FAST2SMS_AUTH = 'ntqPl0oJ2uXBsycbH5EOwiedSRafLhgNMj3IZpmGWK6QvFz89CfLgvubx09mKc7VROerpaFWzUZJYstB';
  const FAST2SMS_MESSAGE_ID = '5812';
  const buildFast2SmsUrl = (phoneNumber) =>
    `https://www.fast2sms.com/dev/whatsapp?authorization=${encodeURIComponent(FAST2SMS_AUTH)}&message_id=${encodeURIComponent(FAST2SMS_MESSAGE_ID)}&numbers=${encodeURIComponent(phoneNumber)}`;

  const generateCurlCommand = (recipientNumber) => {
    return `curl -i -X POST \\
  https://graph.facebook.com/v22.0/${formData.phoneNumberId}/messages \\
  -H 'Authorization: Bearer ${formData.accessToken}' \\
  -H 'Content-Type: application/json' \\
  -d '{
    "messaging_product": "whatsapp",
    "to": "${recipientNumber}",
    "type": "template",
    "template": {
      "name": "${formData.templateName}",
      "language": {
        "code": "${formData.languageCode}"
      }
    }
  }'`;
  };

  const copyToClipboard = async (recipientNumber) => {
    try {
      await navigator.clipboard.writeText(generateCurlCommand(recipientNumber));
      setSnackbar({
        open: true,
        message: 'cURL command copied to clipboard!',
        severity: 'success'
      });
    } catch (err) {
      setSnackbar({
        open: true,
        message: 'Failed to copy to clipboard',
        severity: 'error'
      });
    }
  };

  const sendSingleMessage = async () => {
    setLoading(true);
    setError(null);
    setResponse(null);

    try {
      const url = buildFast2SmsUrl(singleRecipient.recipientNumber);
      const apiResponse = await fetch(url, { method: 'GET' });
      const data = await apiResponse.json();
      
      if (apiResponse.ok && (data.return === true || data.success === true)) {
        setResponse(data);
        setSnackbar({
          open: true,
          message: 'Message sent successfully!',
          severity: 'success'
        });
      } else {
        setError(data);
      }
    } catch (err) {
      setError({ 
        message: 'Network error or CORS issue. Try using the cURL command in your terminal instead.' 
      });
    } finally {
      setLoading(false);
    }
  };

  const sendBulkMessages = async () => {
    setBulkLoading(true);
    setBulkProgress(0);
    setBulkResults([]);
    setPauseBulk(false);

    const results = [];
    const totalRecipients = bulkRecipients.length;

    for (let i = 0; i < totalRecipients; i++) {
      if (pauseBulk) break;

      const recipient = bulkRecipients[i];
      
      // Update status to sending
      setBulkRecipients(prev => 
        prev.map(r => r.id === recipient.id ? { ...r, status: 'sending' } : r)
      );

      try {
        const url = buildFast2SmsUrl(recipient.number);
        const apiResponse = await fetch(url, { method: 'GET' });
        const data = await apiResponse.json();
        
        if (apiResponse.ok && (data.return === true || data.success === true)) {
          setBulkRecipients(prev => 
            prev.map(r => r.id === recipient.id ? { ...r, status: 'success' } : r)
          );
          results.push({ recipient, status: 'success', response: data });
        } else {
          setBulkRecipients(prev => 
            prev.map(r => r.id === recipient.id ? { ...r, status: 'error' } : r)
          );
          results.push({ recipient, status: 'error', error: data });
        }
      } catch (err) {
        setBulkRecipients(prev => 
          prev.map(r => r.id === recipient.id ? { ...r, status: 'error' } : r)
        );
        results.push({ recipient, status: 'error', error: { message: err.message } });
      }

      setBulkProgress(((i + 1) / totalRecipients) * 100);
      
      // Rate limiting - wait 1 second between requests
      if (i < totalRecipients - 1) {
        await new Promise(resolve => setTimeout(resolve, 1000));
      }
    }

    setBulkResults(results);
    setBulkLoading(false);
    
    const successCount = results.filter(r => r.status === 'success').length;
    setSnackbar({
      open: true,
      message: `Bulk send completed! ${successCount}/${totalRecipients} messages sent successfully.`,
      severity: successCount === totalRecipients ? 'success' : 'warning'
    });
  };

  const addRecipient = () => {
    if (newRecipient.number && newRecipient.name) {
      const newId = Math.max(...bulkRecipients.map(r => r.id), 0) + 1;
      setBulkRecipients([
        ...bulkRecipients,
        { id: newId, ...newRecipient, status: 'pending' }
      ]);
      setNewRecipient({ number: '', name: '' });
      setAddRecipientDialog(false);
    }
  };

  const removeRecipient = (id) => {
    setBulkRecipients(bulkRecipients.filter(r => r.id !== id));
  };

  const importFromCSV = (event) => {
    const file = event.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const csv = e.target.result;
        const lines = csv.split('\n');
        const newRecipients = [];
        
        for (let i = 1; i < lines.length; i++) { // Skip header
          const [name, number] = lines[i].split(',');
          if (name && number) {
            const newId = Math.max(...bulkRecipients.map(r => r.id), newRecipients.length) + newRecipients.length + 1;
            newRecipients.push({
              id: newId,
              name: name.trim(),
              number: number.trim(),
              status: 'pending'
            });
          }
        }
        
        setBulkRecipients([...bulkRecipients, ...newRecipients]);
        setSnackbar({
          open: true,
          message: `Imported ${newRecipients.length} recipients from CSV!`,
          severity: 'success'
        });
      };
      reader.readAsText(file);
    }
  };

  const exportToCSV = () => {
    const csvContent = "data:text/csv;charset=utf-8," 
      + "Name,Number,Status\n"
      + bulkRecipients.map(r => `${r.name},${r.number},${r.status}`).join("\n");
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "whatsapp_recipients.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'success': return 'success';
      case 'error': return 'error';
      case 'sending': return 'warning';
      default: return 'default';
    }
  };

  const handleSnackbarClose = () => {
    setSnackbar({ ...snackbar, open: false });
  };

  return (
    <ThemeProvider theme={theme}>
      {showSplash && (
        <Fade in={showSplash} timeout={600}>
          <Box
            sx={{
              minHeight: '100vh',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 3,
              textAlign: 'center',
              px: 2,
              background: 'linear-gradient(135deg, #e8f5e9 0%, #f5f7fa 100%)'
            }}
          >
            <Box sx={{
              width: 84,
              height: 84,
              bgcolor: 'primary.main',
              borderRadius: 3,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 10px 25px rgba(131, 218, 208, 0.25)'
            }}>
              <WhatsAppIcon sx={{ color: 'white', fontSize: 44 }} />
            </Box>
            <Box>
              <Typography variant="h4" sx={{ fontWeight: 700, mb: 1, fontSize: { xs: '1.75rem', md: '2.25rem' } }}>
                WhatsApp Bulk API Tester
              </Typography>
              <Typography variant="subtitle1" sx={{ color: 'text.secondary' }}>
                Send single or bulk template messages with ease
              </Typography>
            </Box>
            <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', justifyContent: 'center' }}>
              <Button
                variant="contained"
                size="large"
                onClick={() => setShowSplash(false)}
              >
                Get Started
              </Button>
            </Box>
            <Typography variant="caption" sx={{ mt: 4, color: 'text.secondary' }}>
              v22.0 • Fast2SMS integration enabled
            </Typography>
          </Box>
        </Fade>
      )}
      {!showSplash && (
      <Box sx={{ flexGrow: 1, bgcolor: 'background.default', minHeight: '100vh' }}>
        {/* Header */}
        <AppBar position="sticky" sx={{ bgcolor: 'primary.main', color: 'common.white', boxShadow: 1 }}>
          <Toolbar>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexGrow: 1 }}>
              <Box
                sx={{
                  width: 40,
                  height: 40,
                  bgcolor: 'common.white',
                  borderRadius: 2,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                <WhatsAppIcon sx={{ color: 'primary.main' }} />
              </Box>
              <Typography variant="h5" component="h1" sx={{ fontWeight: 600, color: 'common.white', fontSize: { xs: '1.1rem', md: '1.25rem' } }}>
                WhatsApp Bulk API Tester
              </Typography>
            </Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <PhoneIcon sx={{ color: 'common.white' }} />
              <Chip label="v22.0" size="small" sx={{ bgcolor: 'common.white', color: 'primary.main', fontWeight: 600 }} />
            </Box>
          </Toolbar>
        </AppBar>

        <Container maxWidth="lg" sx={{ py: { xs: 2, md: 4 }, px: { xs: 2, md: 0 } }}>
          {/* Configuration Section */}
          {/* <Card sx={{ mb: 4 }}>
            <CardContent sx={{ p: 4 }}>
              <Typography variant="h6" sx={{ mb: 3 }}>API Configuration</Typography>
              <Grid container spacing={3}>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Phone Number ID"
                    name="phoneNumberId"
                    value={formData.phoneNumberId}
                    onChange={handleInputChange}
                    placeholder="Your phone number ID"
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Access Token"
                    name="accessToken"
                    type="password"
                    value={formData.accessToken}
                    onChange={handleInputChange}
                    placeholder="Your access token"
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Template Name"
                    name="templateName"
                    value={formData.templateName}
                    onChange={handleInputChange}
                    placeholder="hello_world"
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Language Code"
                    name="languageCode"
                    value={formData.languageCode}
                    onChange={handleInputChange}
                    placeholder="en_US"
                  />
                </Grid>
              </Grid>
            </CardContent>
          </Card> */}

          {/* Tabs for Single vs Bulk */}
          <Card>
            <Tabs
              value={tabValue}
              onChange={handleTabChange}
              variant="scrollable"
              scrollButtons="auto"
              allowScrollButtonsMobile
              textColor="primary"
              indicatorColor="primary"
              sx={{
                borderBottom: 1,
                borderColor: 'divider',
                px: { xs: 1, md: 2 },
                '& .MuiTabs-indicator': {
                  height: 3,
                  borderRadius: 2,
                },
                '& .MuiTab-root': {
                  minHeight: 48,
                  minWidth: 'auto',
                  px: { xs: 1.25, md: 2.5 },
                  mx: { xs: 0.25, md: 0.5 },
                  fontWeight: 600,
                  fontSize: { xs: '0.8rem', md: '0.95rem' },
                  color: 'text.secondary',
                },
                '& .Mui-selected': {
                  color: 'primary.main !important',
                },
                overflowX: { xs: 'auto', md: 'visible' },
              }}
            >
              <Tab label="Single Message" disableRipple />
              <Tab label="Bulk Messages" disableRipple />
              <Tab label="cURL Generator" disableRipple />
            </Tabs>

            {/* Single Message Tab */}
            {tabValue === 0 && (
              <CardContent sx={{ p: { xs: 2, md: 4 } }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
                  <SendIcon color="primary" />
                  <Typography variant="h6">Send Single Message</Typography>
                </Box>

                <Grid container spacing={3}>
                  <Grid item xs={12} md={8}>
                    <TextField
                      fullWidth
                      label="Recipient Number (with country code)"
                      name="recipientNumber"
                      value={singleRecipient.recipientNumber}
                      onChange={handleSingleRecipientChange}
                      placeholder="917409471762"
                    />
                  </Grid>
                  <Grid item xs={12} md={4}>
                    <Button
                      fullWidth
                      variant="contained"
                      size="large"
                      onClick={sendSingleMessage}
                      disabled={loading}
                      startIcon={loading ? <CircularProgress size={20} /> : <SendIcon />}
                      sx={{ height: '56px' }}
                    >
                      {loading ? 'Sending...' : 'Send Message'}
                    </Button>
                  </Grid>
                </Grid>
              </CardContent>
            )}

            {/* Bulk Messages Tab */}
            {tabValue === 1 && (
              <CardContent sx={{ p: { xs: 2, md: 4 } }}>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 3, flexWrap: 'wrap', rowGap: 1 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <SendIcon color="primary" />
                    <Typography variant="h6">Bulk Messages ({bulkRecipients.length} recipients)</Typography>
                  </Box>
                  <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                    <input
                      accept=".csv"
                      style={{ display: 'none' }}
                      id="csv-upload"
                      type="file"
                      onChange={importFromCSV}
                    />
                    <label htmlFor="csv-upload">
                      <Button variant="outlined" component="span" startIcon={<UploadIcon />} size="small">
                        Import CSV
                      </Button>
                    </label>
                    <Button 
                      variant="outlined" 
                      startIcon={<DownloadIcon />} 
                      onClick={exportToCSV}
                      size="small"
                    >
                      Export CSV
                    </Button>
                    <Button 
                      variant="outlined" 
                      startIcon={<AddIcon />} 
                      onClick={() => setAddRecipientDialog(true)}
                      size="small"
                    >
                      Add Recipient
                    </Button>
                  </Box>
                </Box>

                {bulkLoading && (
                  <Box sx={{ mb: 3 }}>
                    <Typography variant="body2" sx={{ mb: 1 }}>
                      Sending bulk messages... {Math.round(bulkProgress)}% complete
                    </Typography>
                    <LinearProgress variant="determinate" value={bulkProgress} />
                    <Box sx={{ display: 'flex', justifyContent: 'center', mt: 2 }}>
                      <Button
                        variant="outlined"
                        onClick={() => setPauseBulk(true)}
                        startIcon={<PauseIcon />}
                      >
                        Pause Bulk Send
                      </Button>
                    </Box>
                  </Box>
                )}

                <TableContainer component={Paper} sx={{ mb: 3, overflowX: 'auto' }}>
                  <Table sx={{ minWidth: 600 }}>
                    <TableHead>
                      <TableRow>
                        <TableCell>Name</TableCell>
                        <TableCell>Phone Number</TableCell>
                        <TableCell>Status</TableCell>
                        <TableCell>Actions</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {bulkRecipients.map((recipient) => (
                        <TableRow key={recipient.id}>
                          <TableCell>{recipient.name}</TableCell>
                          <TableCell>{recipient.number}</TableCell>
                          <TableCell>
                            <Chip 
                              label={recipient.status} 
                              color={getStatusColor(recipient.status)}
                              size="small"
                            />
                          </TableCell>
                          <TableCell>
                            <IconButton 
                              onClick={() => removeRecipient(recipient.id)}
                              size="small"
                              disabled={bulkLoading}
                            >
                              <DeleteIcon />
                            </IconButton>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>

                <Button
                  variant="contained"
                  size="large"
                  onClick={sendBulkMessages}
                  disabled={bulkLoading || bulkRecipients.length === 0}
                  startIcon={bulkLoading ? <CircularProgress size={20} /> : <PlayIcon />}
                  sx={{ mr: 2 }}
                >
                  {bulkLoading ? 'Sending Bulk Messages...' : `Send ${bulkRecipients.length} Messages`}
                </Button>
              </CardContent>
            )}

            {/* cURL Generator Tab */}
            {tabValue === 2 && (
              <CardContent sx={{ p: { xs: 2, md: 4 } }}>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 3 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <CodeIcon color="secondary" />
                    <Typography variant="h6">cURL Command Generator</Typography>
                  </Box>
                  <Button
                    variant="outlined"
                    size="small"
                    startIcon={<CopyIcon />}
                    onClick={() => copyToClipboard(singleRecipient.recipientNumber)}
                  >
                    Copy
                  </Button>
                </Box>

                <Paper
                  sx={{
                    bgcolor: 'grey.900',
                    p: 2,
                    borderRadius: 2,
                    overflow: 'auto',
                    maxHeight: 400
                  }}
                >
                  <Typography
                    component="pre"
                    sx={{
                      color: 'grey.300',
                      fontSize: '0.875rem',
                      fontFamily: 'monospace',
                      whiteSpace: 'pre-wrap',
                      margin: 0
                    }}
                  >
                    {generateCurlCommand(singleRecipient.recipientNumber)}
                  </Typography>
                </Paper>

                <Alert severity="info" sx={{ mt: 2 }}>
                  <Typography variant="body2">
                    <strong>Note:</strong> If the API call fails due to CORS restrictions in the browser,
                    copy this cURL command and run it in your terminal for testing.
                  </Typography>
                </Alert>
              </CardContent>
            )}
          </Card>

          {/* Response Section */}
          {(response || error || bulkResults.length > 0) && (
            <Card sx={{ mt: 4 }}>
              <CardContent sx={{ p: { xs: 2, md: 4 } }}>
                <Typography variant="h6" sx={{ mb: 3 }}>
                  {bulkResults.length > 0 ? 'Bulk Send Results' : 'API Response'}
                </Typography>

                {bulkResults.length > 0 && (
                  <TableContainer component={Paper} sx={{ overflowX: 'auto' }}>
                    <Table sx={{ minWidth: 600 }}>
                      <TableHead>
                        <TableRow>
                          <TableCell>Name</TableCell>
                          <TableCell>Number</TableCell>
                          <TableCell>Status</TableCell>
                          <TableCell>Response</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {bulkResults.map((result, index) => (
                          <TableRow key={index}>
                            <TableCell>{result.recipient.name}</TableCell>
                            <TableCell>{result.recipient.number}</TableCell>
                            <TableCell>
                              <Chip 
                                label={result.status} 
                                color={getStatusColor(result.status)}
                                size="small"
                              />
                            </TableCell>
                            <TableCell>
                              <Typography variant="body2" sx={{ fontFamily: 'monospace', fontSize: '0.75rem' }}>
                                {JSON.stringify(result.response || result.error, null, 2).substring(0, 100)}...
                              </Typography>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </TableContainer>
                )}

                {response && (
                  <Box>
                    <Alert severity="success" icon={<CheckIcon />} sx={{ mb: 2 }}>
                      Message sent successfully!
                    </Alert>
                    <Paper sx={{ bgcolor: 'success.light', p: 2, borderRadius: 2 }}>
                      <Typography
                        component="pre"
                        sx={{
                          fontSize: '0.875rem',
                          fontFamily: 'monospace',
                          whiteSpace: 'pre-wrap',
                          margin: 0,
                          color: 'success.contrastText'
                        }}
                      >
                        {JSON.stringify(response, null, 2)}
                      </Typography>
                    </Paper>
                  </Box>
                )}

                {error && (
                  <Box>
                    <Alert severity="error" icon={<ErrorIcon />} sx={{ mb: 2 }}>
                      Error occurred
                    </Alert>
                    <Paper sx={{ bgcolor: 'error.light', p: 2, borderRadius: 2 }}>
                      <Typography
                        component="pre"
                        sx={{
                          fontSize: '0.875rem',
                          fontFamily: 'monospace',
                          whiteSpace: 'pre-wrap',
                          margin: 0,
                          color: 'error.contrastText'
                        }}
                      >
                        {JSON.stringify(error, null, 2)}
                      </Typography>
                    </Paper>
                  </Box>
                )}
              </CardContent>
            </Card>
          )}

          {/* Documentation Section */}
          <Card sx={{ mt: 4 }}>
            <CardContent sx={{ p: 4 }}>
              <Typography variant="h6" sx={{ mb: 3 }}>
                Quick Setup Guide
              </Typography>
              
              <Grid container spacing={4}>
                <Grid item xs={12} md={6}>
                  <Typography variant="subtitle1" sx={{ mb: 2, fontWeight: 600 }}>
                    Prerequisites:
                  </Typography>
                  <List dense>
                    <ListItem>
                      <ListItemIcon>
                        <CheckIcon color="primary" fontSize="small" />
                      </ListItemIcon>
                      <ListItemText primary="WhatsApp Business Account" />
                    </ListItem>
                    <ListItem>
                      <ListItemIcon>
                        <CheckIcon color="primary" fontSize="small" />
                      </ListItemIcon>
                      <ListItemText primary="Facebook App with WhatsApp Business API" />
                    </ListItem>
                    <ListItem>
                      <ListItemIcon>
                        <CheckIcon color="primary" fontSize="small" />
                      </ListItemIcon>
                      <ListItemText primary="Phone number verified and approved" />
                    </ListItem>
                    <ListItem>
                      <ListItemIcon>
                        <CheckIcon color="primary" fontSize="small" />
                      </ListItemIcon>
                      <ListItemText primary="Message template approved by Meta" />
                    </ListItem>
                  </List>
                </Grid>
                
                <Grid item xs={12} md={6}>
                  <Typography variant="subtitle1" sx={{ mb: 2, fontWeight: 600 }}>
                    Bulk Messaging Tips:
                  </Typography>
                  <List dense>
                    <ListItem>
                      <ListItemIcon>
                        <ErrorIcon color="warning" fontSize="small" />
                      </ListItemIcon>
                      <ListItemText primary="Rate limit: 80 messages/second (we use 1/sec for safety)" />
                    </ListItem>
                    <ListItem>
                      <ListItemIcon>
                        <ErrorIcon color="warning" fontSize="small" />
                      </ListItemIcon>
                      <ListItemText primary="Import CSV with Name,Number format" />
                    </ListItem>
                    <ListItem>
                      <ListItemIcon>
                        <ErrorIcon color="warning" fontSize="small" />
                      </ListItemIcon>
                      <ListItemText primary="Monitor sending progress and pause if needed" />
                    </ListItem>
                    <ListItem>
                      <ListItemIcon>
                        <ErrorIcon color="warning" fontSize="small" />
                      </ListItemIcon>
                      <ListItemText primary="Export results after bulk send" />
                    </ListItem>
                  </List>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Container>

        {/* Add Recipient Dialog */}
        <Dialog open={addRecipientDialog} onClose={() => setAddRecipientDialog(false)}>
          <DialogTitle>Add New Recipient</DialogTitle>
          <DialogContent sx={{ pt: 2 }}>
            <TextField
              fullWidth
              label="Name"
              value={newRecipient.name}
              onChange={(e) => setNewRecipient({ ...newRecipient, name: e.target.value })}
              sx={{ mb: 2 }}
            />
            <TextField
              fullWidth
              label="Phone Number (with country code)"
              value={newRecipient.number}
              onChange={(e) => setNewRecipient({ ...newRecipient, number: e.target.value })}
              placeholder="917409471762"
            />
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setAddRecipientDialog(false)}>Cancel</Button>
            <Button onClick={addRecipient} variant="contained">Add Recipient</Button>
          </DialogActions>
        </Dialog>

        {/* Snackbar for notifications */}
        <Snackbar
          open={snackbar.open}
          autoHideDuration={4000}
          onClose={handleSnackbarClose}
        >
          <Alert
            onClose={handleSnackbarClose}
            severity={snackbar.severity}
            sx={{ width: '100%' }}
          >
            {snackbar.message}
          </Alert>
        </Snackbar>
      </Box>
      )}
    </ThemeProvider>
  );
};

export default Broadcast; 