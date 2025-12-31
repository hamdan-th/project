import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Calendar, MapPin, Users, Clock, Star, Search, Filter, LogIn, UserPlus, X } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { toast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';

interface Venue {
  id: string;
  name: string;
  description?: string;
  location: string;
  city: string;
  capacity: number;
  rating: number;
  price_per_hour: number;
  images: string[];
  amenities: string[];
  contact_phone?: string;
  contact_email?: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

interface Booking {
  id: string;
  venue_id: string;
  booking_date: string;
  start_time: string;
  end_time: string;
  duration_hours: number;
  total_price: number;
  status: 'pending' | 'confirmed' | 'cancelled' | 'completed';
  customer_name: string;
  customer_phone: string;
  customer_email?: string;
  event_type?: string;
  special_requests?: string;
  payment_status: 'pending' | 'paid' | 'refunded';
  created_at: string;
  venues_2025_12_20_19_03?: {
    name: string;
    location: string;
    city: string;
    images: string[];
  };
}

const Index = () => {
  const [venues, setVenues] = useState<Venue[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedLocation, setSelectedLocation] = useState('all');
  const [selectedCapacity, setSelectedCapacity] = useState('all');
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);
  const [showAuthDialog, setShowAuthDialog] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('login');
  const [authForm, setAuthForm] = useState({ email: '', password: '', name: '', phone: '' });
  const [showBookingDialog, setShowBookingDialog] = useState(false);
  const [selectedVenue, setSelectedVenue] = useState<Venue | null>(null);
  const [bookingForm, setBookingForm] = useState({
    booking_date: '',
    start_time: '',
    duration_hours: 2,
    customer_name: '',
    customer_phone: '',
    customer_email: '',
    event_type: '',
    special_requests: ''
  });

  // Load user session and data
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  // Load venues from database
  useEffect(() => {
    loadVenues();
  }, []);

  // Load user bookings when user changes
  useEffect(() => {
    if (user) {
      loadUserBookings();
    } else {
      setBookings([]);
    }
  }, [user]);

  const loadVenues = async () => {
    try {
      const { data, error } = await supabase
        .from('venues_2025_12_20_19_03')
        .select('*')
        .eq('is_active', true)
        .order('rating', { ascending: false });

      if (error) throw error;
      setVenues(data || []);
    } catch (error: any) {
      console.error('Error loading venues:', error);
      toast({
        title: 'خطأ في تحميل القاعات',
        description: error.message,
        variant: 'destructive'
      });
    } finally {
      setLoading(false);
    }
  };

  const loadUserBookings = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase.functions.invoke('booking_management_2025_12_20_19_03/user', {
        headers: {
          Authorization: `Bearer ${(await supabase.auth.getSession()).data.session?.access_token}`
        }
      });

      if (error) throw error;
      setBookings(data.bookings || []);
    } catch (error: any) {
      console.error('Error loading bookings:', error);
      toast({
        title: 'خطأ في تحميل الحجوزات',
        description: error.message,
        variant: 'destructive'
      });
    }
  };

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      if (authMode === 'signup') {
        const { error } = await supabase.auth.signUp({
          email: authForm.email,
          password: authForm.password,
          options: {
            data: {
              full_name: authForm.name,
              phone: authForm.phone
            }
          }
        });
        
        if (error) throw error;
        
        toast({
          title: 'تم إنشاء الحساب بنجاح',
          description: 'يرجى التحقق من بريدك الإلكتروني لتفعيل الحساب'
        });
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email: authForm.email,
          password: authForm.password
        });
        
        if (error) throw error;
        
        toast({
          title: 'تم تسجيل الدخول بنجاح',
          description: 'مرحباً بك في يمن قاعات'
        });
      }
      
      setShowAuthDialog(false);
      setAuthForm({ email: '', password: '', name: '', phone: '' });
    } catch (error: any) {
      toast({
        title: 'خطأ في المصادقة',
        description: error.message,
        variant: 'destructive'
      });
    }
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    toast({
      title: 'تم تسجيل الخروج',
      description: 'نراك قريباً!'
    });
  };

  const handleBookVenue = (venue: Venue) => {
    if (!user) {
      setShowAuthDialog(true);
      return;
    }
    
    setSelectedVenue(venue);
    setBookingForm(prev => ({
      ...prev,
      customer_name: user.user_metadata?.full_name || '',
      customer_email: user.email || '',
      customer_phone: user.user_metadata?.phone || ''
    }));
    setShowBookingDialog(true);
  };

  const handleCreateBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!selectedVenue || !user) return;
    
    try {
      const { data, error } = await supabase.functions.invoke('booking_management_2025_12_20_19_03', {
        body: {
          venue_id: selectedVenue.id,
          ...bookingForm
        },
        headers: {
          Authorization: `Bearer ${(await supabase.auth.getSession()).data.session?.access_token}`
        }
      });

      if (error) throw error;

      toast({
        title: 'تم إرسال طلب الحجز',
        description: data.message || 'سيتم التواصل معك قريباً لتأكيد الحجز'
      });

      setShowBookingDialog(false);
      setBookingForm({
        booking_date: '',
        start_time: '',
        duration_hours: 2,
        customer_name: '',
        customer_phone: '',
        customer_email: '',
        event_type: '',
        special_requests: ''
      });
      
      loadUserBookings();
    } catch (error: any) {
      toast({
        title: 'خطأ في إنشاء الحجز',
        description: error.message,
        variant: 'destructive'
      });
    }
  };

  const filteredVenues = venues.filter(venue => {
    const matchesSearch = venue.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         venue.location.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         venue.city.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesLocation = selectedLocation === 'all' || venue.city.includes(selectedLocation);
    const matchesCapacity = selectedCapacity === 'all' || 
                           (selectedCapacity === 'small' && venue.capacity <= 200) ||
                           (selectedCapacity === 'medium' && venue.capacity > 200 && venue.capacity <= 400) ||
                           (selectedCapacity === 'large' && venue.capacity > 400);
    
    return matchesSearch && matchesLocation && matchesCapacity;
  });

  const VenueCard = ({ venue }: { venue: Venue }) => (
    <Card className="overflow-hidden hover:shadow-lg transition-shadow">
      <div className="relative">
        <img 
          src={venue.images?.[0] || './images/yemen_qaat_logo-J8bDGhRD.png'} 
          alt={venue.name}
          className="w-full h-48 object-cover"
        />
        <Badge 
          className={`absolute top-2 right-2 ${venue.is_active ? 'bg-green-500' : 'bg-red-500'}`}
        >
          {venue.is_active ? 'متاحة' : 'محجوزة'}
        </Badge>
      </div>
      <CardHeader>
        <CardTitle className="text-right">{venue.name}</CardTitle>
        <CardDescription className="text-right flex items-center gap-2">
          <MapPin className="w-4 h-4" />
          {venue.location}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-1">
              <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
              <span>{venue.rating}</span>
            </div>
            <div className="flex items-center gap-1">
              <Users className="w-4 h-4" />
              <span>{venue.capacity} شخص</span>
            </div>
          </div>
          
          <div className="flex flex-wrap gap-1">
            {venue.amenities?.map((amenity, index) => (
              <Badge key={index} variant="secondary" className="text-xs">
                {amenity}
              </Badge>
            ))}
          </div>
          
          <div className="flex justify-between items-center pt-2">
            <span className="text-lg font-bold text-green-600">
              {venue.price_per_hour?.toLocaleString()} ريال/ساعة
            </span>
            <Button 
              onClick={() => handleBookVenue(venue)}
              disabled={!venue.is_active}
              className="bg-blue-600 hover:bg-blue-700"
            >
              {venue.is_active ? 'احجز الآن' : 'غير متاحة'}
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );

  const BookingCard = ({ booking }: { booking: Booking }) => (
    <Card>
      <CardHeader>
        <CardTitle className="text-right">
          {booking.venues_2025_12_20_19_03?.name || 'قاعة غير محددة'}
        </CardTitle>
        <CardDescription className="text-right">
          حجز رقم: {booking.id.slice(0, 8)}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          <div className="flex justify-between">
            <span>التاريخ:</span>
            <span>{new Date(booking.booking_date).toLocaleDateString('ar-YE')}</span>
          </div>
          <div className="flex justify-between">
            <span>الوقت:</span>
            <span>{booking.start_time} - {booking.end_time}</span>
          </div>
          <div className="flex justify-between">
            <span>المدة:</span>
            <span>{booking.duration_hours} ساعات</span>
          </div>
          <div className="flex justify-between">
            <span>المبلغ:</span>
            <span className="font-bold text-green-600">
              {booking.total_price?.toLocaleString()} ريال
            </span>
          </div>
          <div className="flex justify-between">
            <span>الحالة:</span>
            <Badge 
              className={
                booking.status === 'confirmed' ? 'bg-green-500' :
                booking.status === 'pending' ? 'bg-yellow-500' : 'bg-red-500'
              }
            >
              {booking.status === 'confirmed' ? 'مؤكد' :
               booking.status === 'pending' ? 'في الانتظار' : 
               booking.status === 'cancelled' ? 'ملغي' : 'مكتمل'}
            </Badge>
          </div>
        </div>
      </CardContent>
    </Card>
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">جاري التحميل...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100" dir="rtl">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <img 
                src="./images/yemen_qaat_logo-J8bDGhRD.png" 
                alt="Yemen Qaat Logo" 
                className="w-10 h-10 rounded-full"
              />
              <div>
                <h1 className="text-2xl font-bold text-gray-900">يمن قاعات</h1>
                <p className="text-sm text-gray-600">منصة حجز القاعات في اليمن</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {user ? (
                <div className="flex items-center gap-2">
                  <span className="text-sm text-gray-600">
                    مرحباً، {user.user_metadata?.full_name || user.email}
                  </span>
                  <Button variant="outline" size="sm" onClick={handleSignOut}>
                    تسجيل الخروج
                  </Button>
                </div>
              ) : (
                <Button onClick={() => setShowAuthDialog(true)} className="bg-blue-600 hover:bg-blue-700">
                  <LogIn className="w-4 h-4 ml-2" />
                  تسجيل الدخول
                </Button>
              )}
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Tabs defaultValue="venues" className="w-full">
          <TabsList className="grid w-full grid-cols-2 mb-8">
            <TabsTrigger value="venues" className="flex items-center gap-2">
              <Search className="w-4 h-4" />
              البحث عن القاعات
            </TabsTrigger>
            <TabsTrigger value="bookings" className="flex items-center gap-2">
              <Calendar className="w-4 h-4" />
              حجوزاتي ({bookings.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="venues" className="space-y-6">
            {/* Search and Filters */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Filter className="w-5 h-5" />
                  البحث والتصفية
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <Label htmlFor="search">البحث</Label>
                    <Input
                      id="search"
                      placeholder="ابحث عن قاعة أو موقع..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="text-right"
                    />
                  </div>
                  <div>
                    <Label htmlFor="location">المحافظة</Label>
                    <Select value={selectedLocation} onValueChange={setSelectedLocation}>
                      <SelectTrigger>
                        <SelectValue placeholder="اختر المحافظة" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">جميع المحافظات</SelectItem>
                        <SelectItem value="صنعاء">صنعاء</SelectItem>
                        <SelectItem value="عدن">عدن</SelectItem>
                        <SelectItem value="تعز">تعز</SelectItem>
                        <SelectItem value="الحديدة">الحديدة</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="capacity">السعة</Label>
                    <Select value={selectedCapacity} onValueChange={setSelectedCapacity}>
                      <SelectTrigger>
                        <SelectValue placeholder="اختر السعة" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">جميع الأحجام</SelectItem>
                        <SelectItem value="small">صغيرة (حتى 200)</SelectItem>
                        <SelectItem value="medium">متوسطة (200-400)</SelectItem>
                        <SelectItem value="large">كبيرة (أكثر من 400)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Venues Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredVenues.map((venue) => (
                <VenueCard key={venue.id} venue={venue} />
              ))}
            </div>

            {filteredVenues.length === 0 && (
              <Card>
                <CardContent className="text-center py-12">
                  <Search className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    لا توجد قاعات متطابقة
                  </h3>
                  <p className="text-gray-600">
                    جرب تغيير معايير البحث أو التصفية
                  </p>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="bookings" className="space-y-6">
            {!user ? (
              <Card>
                <CardContent className="text-center py-12">
                  <LogIn className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    يرجى تسجيل الدخول
                  </h3>
                  <p className="text-gray-600 mb-4">
                    سجل دخولك لعرض حجوزاتك
                  </p>
                  <Button onClick={() => setShowAuthDialog(true)} className="bg-blue-600 hover:bg-blue-700">
                    تسجيل الدخول
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {bookings.map((booking) => (
                    <BookingCard key={booking.id} booking={booking} />
                  ))}
                </div>

                {bookings.length === 0 && (
                  <Card>
                    <CardContent className="text-center py-12">
                      <Calendar className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                      <h3 className="text-lg font-semibold text-gray-900 mb-2">
                        لا توجد حجوزات
                      </h3>
                      <p className="text-gray-600">
                        ابدأ بحجز قاعتك الأولى من تبويب البحث
                      </p>
                    </CardContent>
                  </Card>
                )}
              </>
            )}
          </TabsContent>
        </Tabs>
      </div>

      {/* Auth Dialog */}
      <Dialog open={showAuthDialog} onOpenChange={setShowAuthDialog}>
        <DialogContent className="sm:max-w-md" dir="rtl">
          <DialogHeader>
            <DialogTitle className="text-right">
              {authMode === 'login' ? 'تسجيل الدخول' : 'إنشاء حساب جديد'}
            </DialogTitle>
            <DialogDescription className="text-right">
              {authMode === 'login' 
                ? 'ادخل بياناتك لتسجيل الدخول' 
                : 'أنشئ حساباً جديداً للبدء في حجز القاعات'
              }
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleAuth} className="space-y-4">
            {authMode === 'signup' && (
              <>
                <div>
                  <Label htmlFor="name">الاسم الكامل</Label>
                  <Input
                    id="name"
                    type="text"
                    value={authForm.name}
                    onChange={(e) => setAuthForm(prev => ({ ...prev, name: e.target.value }))}
                    required
                    className="text-right"
                  />
                </div>
                <div>
                  <Label htmlFor="phone">رقم الهاتف</Label>
                  <Input
                    id="phone"
                    type="tel"
                    value={authForm.phone}
                    onChange={(e) => setAuthForm(prev => ({ ...prev, phone: e.target.value }))}
                    required
                    className="text-right"
                    placeholder="+967-1-234567"
                  />
                </div>
              </>
            )}
            <div>
              <Label htmlFor="email">البريد الإلكتروني</Label>
              <Input
                id="email"
                type="email"
                value={authForm.email}
                onChange={(e) => setAuthForm(prev => ({ ...prev, email: e.target.value }))}
                required
                className="text-right"
              />
            </div>
            <div>
              <Label htmlFor="password">كلمة المرور</Label>
              <Input
                id="password"
                type="password"
                value={authForm.password}
                onChange={(e) => setAuthForm(prev => ({ ...prev, password: e.target.value }))}
                required
                className="text-right"
              />
            </div>
            <div className="flex gap-2">
              <Button type="submit" className="flex-1 bg-blue-600 hover:bg-blue-700">
                {authMode === 'login' ? 'تسجيل الدخول' : 'إنشاء الحساب'}
              </Button>
              <Button 
                type="button" 
                variant="outline" 
                onClick={() => setAuthMode(authMode === 'login' ? 'signup' : 'login')}
              >
                {authMode === 'login' ? 'إنشاء حساب' : 'تسجيل دخول'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Booking Dialog */}
      <Dialog open={showBookingDialog} onOpenChange={setShowBookingDialog}>
        <DialogContent className="sm:max-w-lg" dir="rtl">
          <DialogHeader>
            <DialogTitle className="text-right">
              حجز {selectedVenue?.name}
            </DialogTitle>
            <DialogDescription className="text-right">
              املأ البيانات التالية لإتمام الحجز
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleCreateBooking} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="booking_date">تاريخ الحجز</Label>
                <Input
                  id="booking_date"
                  type="date"
                  value={bookingForm.booking_date}
                  onChange={(e) => setBookingForm(prev => ({ ...prev, booking_date: e.target.value }))}
                  required
                  min={new Date().toISOString().split('T')[0]}
                />
              </div>
              <div>
                <Label htmlFor="start_time">وقت البداية</Label>
                <Input
                  id="start_time"
                  type="time"
                  value={bookingForm.start_time}
                  onChange={(e) => setBookingForm(prev => ({ ...prev, start_time: e.target.value }))}
                  required
                />
              </div>
            </div>
            <div>
              <Label htmlFor="duration_hours">عدد الساعات</Label>
              <Select 
                value={bookingForm.duration_hours.toString()} 
                onValueChange={(value) => setBookingForm(prev => ({ ...prev, duration_hours: parseInt(value) }))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1">ساعة واحدة</SelectItem>
                  <SelectItem value="2">ساعتان</SelectItem>
                  <SelectItem value="3">3 ساعات</SelectItem>
                  <SelectItem value="4">4 ساعات</SelectItem>
                  <SelectItem value="6">6 ساعات</SelectItem>
                  <SelectItem value="8">8 ساعات</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="customer_name">اسم العميل</Label>
              <Input
                id="customer_name"
                type="text"
                value={bookingForm.customer_name}
                onChange={(e) => setBookingForm(prev => ({ ...prev, customer_name: e.target.value }))}
                required
                className="text-right"
              />
            </div>
            <div>
              <Label htmlFor="customer_phone">رقم الهاتف</Label>
              <Input
                id="customer_phone"
                type="tel"
                value={bookingForm.customer_phone}
                onChange={(e) => setBookingForm(prev => ({ ...prev, customer_phone: e.target.value }))}
                required
                className="text-right"
              />
            </div>
            <div>
              <Label htmlFor="customer_email">البريد الإلكتروني (اختياري)</Label>
              <Input
                id="customer_email"
                type="email"
                value={bookingForm.customer_email}
                onChange={(e) => setBookingForm(prev => ({ ...prev, customer_email: e.target.value }))}
                className="text-right"
              />
            </div>
            <div>
              <Label htmlFor="event_type">نوع المناسبة</Label>
              <Input
                id="event_type"
                type="text"
                value={bookingForm.event_type}
                onChange={(e) => setBookingForm(prev => ({ ...prev, event_type: e.target.value }))}
                className="text-right"
                placeholder="زفاف، مؤتمر، احتفال..."
              />
            </div>
            <div>
              <Label htmlFor="special_requests">طلبات خاصة (اختياري)</Label>
              <Textarea
                id="special_requests"
                value={bookingForm.special_requests}
                onChange={(e) => setBookingForm(prev => ({ ...prev, special_requests: e.target.value }))}
                className="text-right"
                placeholder="أي طلبات أو ملاحظات خاصة..."
              />
            </div>
            {selectedVenue && (
              <div className="bg-gray-50 p-4 rounded-lg">
                <div className="flex justify-between items-center">
                  <span>التكلفة المتوقعة:</span>
                  <span className="text-lg font-bold text-green-600">
                    {(selectedVenue.price_per_hour * bookingForm.duration_hours).toLocaleString()} ريال
                  </span>
                </div>
                <p className="text-sm text-gray-600 mt-1">
                  {selectedVenue.price_per_hour.toLocaleString()} ريال/ساعة × {bookingForm.duration_hours} ساعات
                </p>
              </div>
            )}
            <div className="flex gap-2">
              <Button type="submit" className="flex-1 bg-blue-600 hover:bg-blue-700">
                إرسال طلب الحجز
              </Button>
              <Button 
                type="button" 
                variant="outline" 
                onClick={() => setShowBookingDialog(false)}
              >
                إلغاء
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Footer */}
      <footer className="bg-white border-t mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center">
            <div className="flex items-center justify-center gap-2 mb-4">
              <img 
                src="./images/yemen_qaat_logo-J8bDGhRD.png" 
                alt="Yemen Qaat Logo" 
                className="w-8 h-8 rounded-full"
              />
              <span className="text-lg font-semibold">يمن قاعات</span>
            </div>
            <p className="text-gray-600 mb-2">
              منصة حجز القاعات الرائدة في اليمن
            </p>
            <p className="text-sm text-gray-500">
              © 2025 يمن قاعات. جميع الحقوق محفوظة.
            </p>
            <div className="flex justify-center gap-4 mt-4 text-sm text-gray-600">
              <span>📞 +967-1-234567</span>
              <span>📧 info@yemenqaat.com</span>
              <span>🌐 www.yemenqaat.com</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Index;