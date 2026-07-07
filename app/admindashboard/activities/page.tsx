"use client";

import { useState } from "react";
import { PlusCircle, Calendar, Clock, MapPin } from "lucide-react";

type Activity = {
    id: string;
    title: string;
    date: string;
    startTime: string;
    endTime: string;
    location: string;
};

export default function ActivitiesPage() {
    const [activities, setActivities] = useState<Activity[]>([
        {
            id: "1",
            title: "Music Day",
            date: "2026-07-10",
            startTime: "09:00",
            endTime: "11:00",
            location: "Main Hall",
        },
        {
            id: "2",
            title: "Sports Day",
            date: "2026-07-12",
            startTime: "10:00",
            endTime: "13:00",
            location: "Play Ground",
        },
    ]);

    const [showForm, setShowForm] = useState(false);

    const [form, setForm] = useState({
        title: "",
        date: "",
        startTime: "",
        endTime: "",
        location: "",
    });

    const handleAdd = () => {
        if (!form.title) return;

        const newActivity: Activity = {
            id: Date.now().toString(),
            ...form,
        };

        setActivities((prev) => [newActivity, ...prev]);

        setForm({
            title: "",
            date: "",
            startTime: "",
            endTime: "",
            location: "",
        });

        setShowForm(false);
    };

    return (
        <div className="space-y-6">

            {/* HEADER */}
            <div className="flex justify-between items-center">
                <h1 className="text-2xl font-bold text-zinc-900 dark:text-white">
                    Activities
                </h1>

                <button
                    onClick={() => setShowForm(!showForm)}
                    className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700"
                >
                    <PlusCircle className="h-4 w-4" />
                    Add Activity
                </button>
            </div>

            {/* FORM */}
            {showForm && (
                <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-4 rounded-2xl space-y-3">

                    <input
                        placeholder="Title"
                        className="w-full p-2 rounded-lg border dark:bg-zinc-800"
                        value={form.title}
                        onChange={(e) => setForm({ ...form, title: e.target.value })}
                    />

                    <input
                        type="date"
                        className="w-full p-2 rounded-lg border dark:bg-zinc-800"
                        value={form.date}
                        onChange={(e) => setForm({ ...form, date: e.target.value })}
                    />

                    <div className="grid grid-cols-2 gap-2">
                        <input
                            type="time"
                            className="p-2 rounded-lg border dark:bg-zinc-800"
                            value={form.startTime}
                            onChange={(e) => setForm({ ...form, startTime: e.target.value })}
                        />

                        <input
                            type="time"
                            className="p-2 rounded-lg border dark:bg-zinc-800"
                            value={form.endTime}
                            onChange={(e) => setForm({ ...form, endTime: e.target.value })}
                        />
                    </div>

                    <input
                        placeholder="Location"
                        className="w-full p-2 rounded-lg border dark:bg-zinc-800"
                        value={form.location}
                        onChange={(e) => setForm({ ...form, location: e.target.value })}
                    />

                    <button
                        onClick={handleAdd}
                        className="w-full bg-emerald-600 text-white py-2 rounded-xl hover:bg-emerald-700"
                    >
                        Save Activity
                    </button>
                </div>
            )}

            {/* LIST */}
            <div className="grid md:grid-cols-2 gap-4">
                {activities.map((a) => (
                    <div
                        key={a.id}
                        className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-4 rounded-2xl space-y-2"
                    >
                        <h2 className="text-lg font-bold">{a.title}</h2>

                        <div className="text-sm text-zinc-500 flex items-center gap-2">
                            <Calendar className="h-4 w-4" />
                            {a.date}
                        </div>

                        <div className="text-sm text-zinc-500 flex items-center gap-2">
                            <Clock className="h-4 w-4" />
                            {a.startTime} - {a.endTime}
                        </div>

                        <div className="text-sm text-zinc-500 flex items-center gap-2">
                            <MapPin className="h-4 w-4" />
                            {a.location}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}