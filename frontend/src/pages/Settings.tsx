import { useState } from 'react'
import Card from '../components/ui/Card'
import Input from '../components/ui/Input'
import Button from '../components/ui/Button'

export default function Settings() {
  const [form, setForm] = useState({
    schoolName: '',
    email: '',
    phone: '',
    address: '',
    logo: '',
  })

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    console.log('Settings saved:', form)
    // You can later integrate this with an API endpoint, e.g. api.put('/settings', form)
  }

  return (
    <div className="space-y-6">
      <Card>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-100">School Settings</h2>
          <Button onClick={handleSubmit}>Save Changes</Button>
        </div>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            name="schoolName"
            placeholder="School Name"
            value={form.schoolName}
            onChange={handleChange}
            required
          />
          <Input
            name="email"
            type="email"
            placeholder="Contact Email"
            value={form.email}
            onChange={handleChange}
            required
          />
          <Input
            name="phone"
            type="tel"
            placeholder="Phone Number"
            value={form.phone}
            onChange={handleChange}
          />
          <Input
            name="address"
            placeholder="Address"
            value={form.address}
            onChange={handleChange}
          />
          <Input
            name="logo"
            type="url"
            placeholder="Logo URL"
            value={form.logo}
            onChange={handleChange}
          />
        </form>
      </Card>

      <Card>
        <h3 className="text-base font-semibold text-gray-100 mb-2">Admin Profile</h3>
        <p className="text-sm text-gray-300">
          Manage your account, password, and personal details here.
        </p>
        <div className="mt-4 flex gap-3">
          <Button variant="secondary" size="sm">Change Password</Button>
          <Button variant="secondary" size="sm">Edit Profile</Button>
        </div>
      </Card>
    </div>
  )
}
