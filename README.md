# বুলবুল আহম্মেদ বুলু: নির্বাচনী ওয়েবসাইট

- দেখতে: `index.html` ডাবল ক্লিক করুন।
- মার্কা, ফোন, হোয়াটসঅ্যাপ, ফেসবুক: `assets/js/config.js`
- লেখা ও প্রতিশ্রুতি: `index.html`
- ছবি: `assets/img/`
- অনলাইনে দিতে: `index.html` ও `assets/` হোস্টিংয়ে আপলোড করুন। তারপর `index.html`-এর `og:image` লাইনে পুরো ডোমেইনসহ লিংক দিন, নইলে ফেসবুকে ছবি আসবে না।
- Tailwind ক্লাস বদলালে আবার বিল্ড করুন:
  `npx tailwindcss@3 -c tailwind.config.js -i src/input.css -o assets/css/style.css --minify`
- সভার ছবি: `assets/img/gallery/` (`-s` লেখা ফাইলগুলো মোবাইলের ছোট কপি)। `assets/img/picture/` মূল ছবি, হোস্টিংয়ে তোলার দরকার নেই।
- লিফলেট ও কভারের ডিজাইন: `src/print/`, তৈরি ফাইল: `assets/download/`। মার্কা বা ঠিকানা বদলালে এগুলো আবার বানাতে হবে।
