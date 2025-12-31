import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Authorization, X-Client-Info, apikey, Content-Type, X-Application-Name',
};

interface BookingRequest {
  venue_id: string;
  booking_date: string;
  start_time: string;
  duration_hours: number;
  customer_name: string;
  customer_phone: string;
  customer_email?: string;
  event_type?: string;
  special_requests?: string;
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    // Create Supabase client
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
      {
        auth: {
          autoRefreshToken: false,
          persistSession: false
        }
      }
    );

    // Get user from JWT
    const authHeader = req.headers.get('Authorization')!;
    const token = authHeader.replace('Bearer ', '');
    const { data: { user }, error: authError } = await supabaseClient.auth.getUser(token);

    if (authError || !user) {
      return new Response(
        JSON.stringify({ error: 'Unauthorized' }),
        { 
          status: 401, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      );
    }

    const method = req.method;
    const url = new URL(req.url);
    const pathSegments = url.pathname.split('/').filter(Boolean);

    switch (method) {
      case 'POST':
        return await createBooking(req, supabaseClient, user.id);
      
      case 'GET':
        if (pathSegments.length > 1 && pathSegments[1] === 'user') {
          return await getUserBookings(supabaseClient, user.id);
        } else if (pathSegments.length > 1 && pathSegments[1] === 'availability') {
          const venueId = url.searchParams.get('venue_id');
          const date = url.searchParams.get('date');
          return await checkAvailability(supabaseClient, venueId, date);
        }
        break;
      
      case 'PUT':
        const bookingId = pathSegments[1];
        return await updateBooking(req, supabaseClient, user.id, bookingId);
      
      case 'DELETE':
        const cancelBookingId = pathSegments[1];
        return await cancelBooking(supabaseClient, user.id, cancelBookingId);
    }

    return new Response(
      JSON.stringify({ error: 'Method not allowed' }),
      { 
        status: 405, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    );

  } catch (error) {
    console.error('Error:', error);
    return new Response(
      JSON.stringify({ error: 'Internal server error', details: error.message }),
      { 
        status: 500, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    );
  }
});

async function createBooking(req: Request, supabaseClient: any, userId: string) {
  try {
    const bookingData: BookingRequest = await req.json();

    // Validate required fields
    if (!bookingData.venue_id || !bookingData.booking_date || !bookingData.start_time || 
        !bookingData.duration_hours || !bookingData.customer_name || !bookingData.customer_phone) {
      return new Response(
        JSON.stringify({ error: 'Missing required fields' }),
        { 
          status: 400, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      );
    }

    // Get venue details
    const { data: venue, error: venueError } = await supabaseClient
      .from('venues_2025_12_20_19_03')
      .select('*')
      .eq('id', bookingData.venue_id)
      .eq('is_active', true)
      .single();

    if (venueError || !venue) {
      return new Response(
        JSON.stringify({ error: 'Venue not found or inactive' }),
        { 
          status: 404, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      );
    }

    // Calculate end time and total price
    const startTime = new Date(`${bookingData.booking_date}T${bookingData.start_time}`);
    const endTime = new Date(startTime.getTime() + (bookingData.duration_hours * 60 * 60 * 1000));
    const totalPrice = venue.price_per_hour * bookingData.duration_hours;

    // Check for conflicts
    const { data: conflicts, error: conflictError } = await supabaseClient
      .from('bookings_2025_12_20_19_03')
      .select('*')
      .eq('venue_id', bookingData.venue_id)
      .eq('booking_date', bookingData.booking_date)
      .in('status', ['pending', 'confirmed'])
      .gte('end_time', bookingData.start_time)
      .lte('start_time', endTime.toTimeString().slice(0, 8));

    if (conflictError) {
      throw conflictError;
    }

    if (conflicts && conflicts.length > 0) {
      return new Response(
        JSON.stringify({ 
          error: 'Time slot not available', 
          conflicts: conflicts.map(c => ({ start_time: c.start_time, end_time: c.end_time }))
        }),
        { 
          status: 409, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      );
    }

    // Create booking
    const { data: booking, error: bookingError } = await supabaseClient
      .from('bookings_2025_12_20_19_03')
      .insert({
        venue_id: bookingData.venue_id,
        user_id: userId,
        booking_date: bookingData.booking_date,
        start_time: bookingData.start_time,
        end_time: endTime.toTimeString().slice(0, 8),
        duration_hours: bookingData.duration_hours,
        total_price: totalPrice,
        customer_name: bookingData.customer_name,
        customer_phone: bookingData.customer_phone,
        customer_email: bookingData.customer_email,
        event_type: bookingData.event_type,
        special_requests: bookingData.special_requests,
        status: 'pending'
      })
      .select('*')
      .single();

    if (bookingError) {
      throw bookingError;
    }

    return new Response(
      JSON.stringify({ 
        success: true, 
        booking: booking,
        venue: venue,
        message: 'تم إنشاء الحجز بنجاح. سيتم التواصل معك قريباً لتأكيد الحجز.'
      }),
      { 
        status: 201, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    );

  } catch (error) {
    console.error('Create booking error:', error);
    return new Response(
      JSON.stringify({ error: 'Failed to create booking', details: error.message }),
      { 
        status: 500, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    );
  }
}

async function getUserBookings(supabaseClient: any, userId: string) {
  try {
    const { data: bookings, error } = await supabaseClient
      .from('bookings_2025_12_20_19_03')
      .select(`
        *,
        venues_2025_12_20_19_03 (
          name,
          location,
          city,
          images
        )
      `)
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error) {
      throw error;
    }

    return new Response(
      JSON.stringify({ success: true, bookings: bookings || [] }),
      { 
        status: 200, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    );

  } catch (error) {
    console.error('Get user bookings error:', error);
    return new Response(
      JSON.stringify({ error: 'Failed to fetch bookings', details: error.message }),
      { 
        status: 500, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    );
  }
}

async function checkAvailability(supabaseClient: any, venueId: string | null, date: string | null) {
  try {
    if (!venueId || !date) {
      return new Response(
        JSON.stringify({ error: 'venue_id and date are required' }),
        { 
          status: 400, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      );
    }

    const { data: bookings, error } = await supabaseClient
      .from('bookings_2025_12_20_19_03')
      .select('start_time, end_time, status')
      .eq('venue_id', venueId)
      .eq('booking_date', date)
      .in('status', ['pending', 'confirmed']);

    if (error) {
      throw error;
    }

    // Generate available time slots (9 AM to 11 PM)
    const availableSlots = [];
    for (let hour = 9; hour <= 23; hour++) {
      const timeSlot = `${hour.toString().padStart(2, '0')}:00`;
      const isBooked = bookings?.some((booking: any) => {
        const bookingStart = booking.start_time;
        const bookingEnd = booking.end_time;
        return timeSlot >= bookingStart && timeSlot < bookingEnd;
      });

      if (!isBooked) {
        availableSlots.push(timeSlot);
      }
    }

    return new Response(
      JSON.stringify({ 
        success: true, 
        available_slots: availableSlots,
        booked_slots: bookings || []
      }),
      { 
        status: 200, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    );

  } catch (error) {
    console.error('Check availability error:', error);
    return new Response(
      JSON.stringify({ error: 'Failed to check availability', details: error.message }),
      { 
        status: 500, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    );
  }
}

async function updateBooking(req: Request, supabaseClient: any, userId: string, bookingId: string) {
  try {
    const updateData = await req.json();

    // Only allow updating certain fields
    const allowedFields = ['customer_name', 'customer_phone', 'customer_email', 'event_type', 'special_requests'];
    const filteredData = Object.keys(updateData)
      .filter(key => allowedFields.includes(key))
      .reduce((obj: any, key) => {
        obj[key] = updateData[key];
        return obj;
      }, {});

    const { data: booking, error } = await supabaseClient
      .from('bookings_2025_12_20_19_03')
      .update(filteredData)
      .eq('id', bookingId)
      .eq('user_id', userId)
      .select('*')
      .single();

    if (error) {
      throw error;
    }

    return new Response(
      JSON.stringify({ 
        success: true, 
        booking: booking,
        message: 'تم تحديث الحجز بنجاح'
      }),
      { 
        status: 200, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    );

  } catch (error) {
    console.error('Update booking error:', error);
    return new Response(
      JSON.stringify({ error: 'Failed to update booking', details: error.message }),
      { 
        status: 500, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    );
  }
}

async function cancelBooking(supabaseClient: any, userId: string, bookingId: string) {
  try {
    const { data: booking, error } = await supabaseClient
      .from('bookings_2025_12_20_19_03')
      .update({ status: 'cancelled' })
      .eq('id', bookingId)
      .eq('user_id', userId)
      .select('*')
      .single();

    if (error) {
      throw error;
    }

    return new Response(
      JSON.stringify({ 
        success: true, 
        booking: booking,
        message: 'تم إلغاء الحجز بنجاح'
      }),
      { 
        status: 200, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    );

  } catch (error) {
    console.error('Cancel booking error:', error);
    return new Response(
      JSON.stringify({ error: 'Failed to cancel booking', details: error.message }),
      { 
        status: 500, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    );
  }
}