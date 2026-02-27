import { supabase } from './supabase';
import type { IftarListing } from './types';

// Helper to map DB row (snake_case) to Frontend Type (camelCase)
const mapFromDB = (row: any): IftarListing => ({
    id: row.id.toString(),
    landmark: row.landmark,
    address: row.address,
    mapUrl: row.map_url,
    lat: row.lat,
    lng: row.lng,
    type: row.type,
    contact: row.contact,
    notes: row.notes,
    upvotes: row.upvotes,
    createdAt: row.created_at,
    isDaily: row.is_daily
});

// Helper to map Frontend Type to DB row
const mapToDB = (l: Partial<IftarListing>) => ({
    landmark: l.landmark,
    address: l.address,
    map_url: l.mapUrl,
    lat: l.lat,
    lng: l.lng,
    type: l.type,
    contact: l.contact,
    notes: l.notes,
    upvotes: l.upvotes,
    is_daily: l.isDaily
});

export const getStoredListings = async (): Promise<IftarListing[]> => {
    const { data, error } = await supabase
        .from('iftar_listings')
        .select('*')
        .order('created_at', { ascending: false });

    if (error) {
        console.error("Supabase fetch error:", error);
        return [];
    }

    return filterExpired((data || []).map(mapFromDB));
};

export const saveListing = async (listing: IftarListing) => {
    const { error } = await supabase
        .from('iftar_listings')
        .insert([mapToDB(listing)]);

    if (error) {
        console.error("Supabase insert error:", error);
        throw error;
    }
};

export const updateListingUpvotes = async (id: string, delta: number) => {
    // Note: To be safe with concurrent updates, we should use an RPC, 
    // but for now, we'll do a simple increment.
    const { data: current } = await supabase
        .from('iftar_listings')
        .select('upvotes')
        .eq('id', id)
        .single();

    const newCount = (current?.upvotes || 0) + delta;

    const { error } = await supabase
        .from('iftar_listings')
        .update({ upvotes: newCount })
        .eq('id', id);

    if (error) {
        console.error("Supabase update error:", error);
    }
};

const filterExpired = (listings: IftarListing[]): IftarListing[] => {
    const now = new Date();
    const today = now.toISOString().split('T')[0];
    const currentHour = now.getHours();

    return listings.filter(l => {
        if (typeof l.lat !== 'number' || typeof l.lng !== 'number') return false;

        // Daily markers stay forever
        if (l.isDaily) return true;

        // If it's after 8 PM (20:00), we clear non-daily posts from today 
        // as iftar is over and it avoids cluttering for tomorrow morning.
        if (currentHour >= 20) return false;

        const createdDate = l.createdAt?.split('T')[0];
        return createdDate === today;
    });
};
