import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

dotenv.config();

const supabase = createClient(
    process.env.VITE_SUPABASE_URL,
    process.env.VITE_SUPABASE_ANON_KEY
);

const dummyData = [
    {
        landmark: "বাইতুল মোকাররম জাতীয় মসজিদ",
        address: "পল্টন, ঢাকা",
        map_url: "https://maps.app.goo.gl/3QW6n7nJ8r1kGgWp9",
        lat: 23.7291,
        lng: 90.4127,
        type: "বিশাল ইফতার আয়োজন (খেজুর, শরবত ও ফল)",
        is_daily: true,
        notes: "দক্ষিণ প্লাজায় কয়েক হাজার মানুষের ব্যবস্থা থাকে।"
    },
    {
        landmark: "হাইকোর্ট মাজার মসজিদ",
        address: "সুপ্রিম কোর্ট এলাকা, ঢাকা",
        map_url: "https://maps.app.goo.gl/uXpW6n7nJ8r1kGgWp9",
        lat: 23.7314,
        lng: 90.3995,
        type: "খিচুড়ি ও হালিম",
        is_daily: true,
        notes: "মুসাফির এবং অভাবী মানুষের জন্য বিশেষ ব্যবস্থা।"
    },
    {
        landmark: "চকবাজার শাহী মসজিদ",
        address: "পুরান ঢাকা, চকবাজার",
        map_url: "https://maps.app.goo.gl/vXpW6n7nJ8r1kGgWp9",
        lat: 23.7171,
        lng: 90.3957,
        type: "পুরান ঢাকার ঐতিহ্যবাহী ইফতার",
        is_daily: true,
        notes: "মসজিদের গেটের সামনে অনেক খাবার বিতরণ করা হয়।"
    },
    {
        landmark: "মোহাম্মদপুর টাউন হল মসজিদ",
        address: "মোহাম্মদপুর, ঢাকা",
        map_url: "https://maps.app.goo.gl/wXpW6n7nJ8r1kGgWp9",
        lat: 23.7645,
        lng: 90.3622,
        type: "খেজুর, মুড়ি ও ছোলা",
        is_daily: true,
        notes: "খুবই সুশৃঙ্খল পরিবেশ।"
    }
];

async function seed() {
    console.log("Cleaning up old data...");
    const { error: delError } = await supabase
        .from('iftar_listings')
        .delete()
        .neq('id', '00000000-0000-0000-0000-000000000000'); // Delete all

    if (delError) {
        console.error("Cleanup error:", delError);
        return;
    }

    console.log("Inserting fresh UTF-8 data...");
    const { error: insError } = await supabase
        .from('iftar_listings')
        .insert(dummyData);

    if (insError) {
        console.error("Insertion error:", insError);
    } else {
        console.log("Successfully seeded with proper encoding! 🎉");
    }
}

seed();
