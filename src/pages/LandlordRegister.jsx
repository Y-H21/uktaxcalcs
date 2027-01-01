import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { calculatorCss, DateInput, formatPounds, SelectInput, styles } from "../components/CalculatorParts";
import PageLinks from "../components/PageLinks";
import PageMeta from "../components/PageMeta";
import SaveResults from "../components/SaveResults";
import { calculateRegisterFee, daysBetween } from "../lib/taxCalculations";
import { LANDLORD_REGISTER } from "../lib/taxRates";

const ACCENT = "#4338ca";

const REGION_OPTIONS = LANDLORD_REGISTER.regions.map((region) => ({
  id: region.id, label: `${region.name} (${region.places})`,
}));
const PROPERTY_OPTIONS = Array.from({ length: 20 }, (_, index) => ({ id: String(index + 1), label: String(index + 1) }));

const formatDate = (dateText) =>
  new Date(`${dateText}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
const formatPence = (amount) => "£" + amount.toLocaleString("en-GB", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

function getToday() {
  const now = new Date();
  const twoDigits = (number) => String(number).padStart(2, "0");
  return `${now.getFullYear()}-${twoDigits(now.getMonth() + 1)}-${twoDigits(now.getDate())}`;
}

function Row({ label, value, isTotal = false }) {
  return (
    <div style={{ ...styles.resultRow, ...(isTotal ? styles.totalRow : {}) }}>
      <span>{label}</span>
      <span style={{ textAlign: "right" }}>{value}</span>
    </div>
  );
}

export default function LandlordRegister() {
  const earliestDate = LANDLORD_REGISTER.serviceOpened;
  // The page is built ahead of time, so today's date is only filled in once it opens in a browser.
  const [today, setToday] = useState(earliestDate);
  const [regionId, setRegionId] = useState("west-midlands");
  const [propertyCount, setPropertyCount] = useState("1");
  const [registrationDate, setRegistrationDate] = useState(earliestDate);

  useEffect(() => {
    const currentDate = getToday();
    setToday(currentDate);
    if (currentDate > earliestDate) setRegistrationDate(currentDate);
  }, [earliestDate]);

  const region = LANDLORD_REGISTER.regions.find((option) => option.id === regionId);
  const daysLeft = daysBetween(today, region.deadline);
  const hasValidDate = registrationDate >= earliestDate;
  const fee = hasValidDate ? calculateRegisterFee(registrationDate, Number(propertyCount)) : null;
  const isAfterDeadline = hasValidDate && registrationDate > region.deadline;

  return (
    <div style={styles.page}>
      <PageMeta
        title="Landlord Register: Your Deadline and Exact Fee | UKTaxCalcs.co.uk"
        description="Find your deadline to register your rental property in England, and work out the exact first payment. The £65 fee is lower if you register during the 2027 rollout."
        path="/landlord-register"
      />
      <style>{calculatorCss}</style>
      <main id="main" style={styles.container}>
        <header style={styles.header}>
          <div style={{ ...styles.badge, color: ACCENT, background: `${ACCENT}14` }}>LANDLORDS IN ENGLAND</div>
          <h1 style={styles.title}>Landlord register deadline and fee</h1>
          <p style={styles.subtitle}>See when you must register your rental property, and exactly what your first payment will be.</p>
        </header>

        <div style={styles.card}>
          <SelectInput label="Where the property is" options={REGION_OPTIONS} value={regionId} onChange={setRegionId} />
          <SelectInput label="How many properties you'll register that day" options={PROPERTY_OPTIONS} value={propertyCount} onChange={setPropertyCount} />
          <DateInput label="The day you plan to register" hint="You can register any time from 15 December 2026, even before your region opens." value={registrationDate} min={earliestDate} onChange={setRegistrationDate} />

          <div style={styles.headline} aria-live="polite">
            <div style={styles.headlineLabel}>Register by</div>
            <div style={{ ...styles.headlineValue, fontSize: 32 }}>{formatDate(region.deadline)}</div>
            <div style={styles.headlineSplit}>
              <div>
                <div style={styles.headlineLabel}>First payment</div>
                <div style={styles.headlineSmall}>{fee ? formatPence(fee.firstPayment) : "Pick a date"}</div>
              </div>
              <div>
                <div style={styles.headlineLabel}>{daysLeft >= 0 ? "Days left" : "Deadline"}</div>
                <div style={styles.headlineSmall}>{daysLeft >= 0 ? daysLeft : "Passed"}</div>
              </div>
            </div>
          </div>

          {isAfterDeadline && (
            <p data-save="note" style={styles.notice}>
              <strong>That's after your deadline.</strong> You could be fined up to £7,000 for not registering in time.
            </p>
          )}
          {!hasValidDate && <p data-save="note" style={styles.notice}>Pick a date from 15 December 2026, when the register opened.</p>}

          {fee && (
            <div style={styles.breakdown}>
              <h2 style={styles.breakdownTitle}>Your dates and costs</h2>
              <Row label={`${region.name} opens`} value={formatDate(region.opens)} />
              <Row label="Full fee for a year, each property" value={formatPence(LANDLORD_REGISTER.yearlyFee)} />
              <Row label="Days you're charged for" value={fee.chargedDays} />
              <Row label="First payment, each property" value={formatPence(fee.feePerProperty)} />
              <Row label="First payment in total" value={formatPence(fee.firstPayment)} isTotal />
              <Row label={`Then from ${formatDate(fee.renewalDate)}`} value={`${formatPounds(fee.yearlyPayment)} a year`} />
            </div>
          )}

          <SaveResults />
        </div>

        <section style={styles.info}>
          <h2 style={styles.infoTitle}>The landlord register explained</h2>
          <h3 style={styles.infoHeading}>Why your first payment isn't £65</h3>
          <p style={styles.infoText}>
            You aren't charged for any days before 15 November 2027, when the rollout has finished. The earlier you register, the smaller the first payment, but your renewal comes round sooner. All your properties share the renewal date of the first one you register.
          </p>
          <h3 style={styles.infoHeading}>Who has to register</h3>
          <p style={styles.infoText}>
            Private landlords in England with a property let on an assured or regulated tenancy, including companies and landlords who live abroad. If you own it jointly, each of you needs an account. The deadline depends on where the property is, not where you live. Some supported housing is exempt. Wales and Scotland have their own schemes.
          </p>
          <h3 style={styles.infoHeading}>What to have ready</h3>
          <ul style={styles.list}>
            <li>Your contact details, and your company number if you have one</li>
            <li>The property's address and number of bedrooms</li>
            <li>Tenancy details, including the rent</li>
            <li>Gas safety certificate, if there's gas</li>
            <li>Electrical safety certificate (EICR)</li>
            <li>Energy Performance Certificate (EPC)</li>
            <li>Any licence, such as an HMO licence</li>
          </ul>
          <p style={styles.infoText}>You can add the certificates and tenancy details up to 28 days after the property details.</p>
          <h3 style={styles.infoHeading}>All the deadlines</h3>
          {LANDLORD_REGISTER.regions.map((option) => (
            <Row key={option.id} label={option.name} value={formatDate(option.deadline)} />
          ))}
          <h3 style={{ ...styles.infoHeading, marginTop: 24 }}>Where to register</h3>
          <p style={styles.infoText}>
            We don't take registrations or payments. Only register on <a href="https://www.gov.uk/register-your-rental-property">GOV.UK</a>, and read <a href="https://www.gov.uk/guidance/register-your-rental-property-service-guidance-for-landlords">the official guidance</a> first. You may also want to see <Link to="/landlord-tax-2027">how your rental tax changes in April 2027</Link>.
          </p>
        </section>

        <footer style={styles.footer}>A guide only, not legal advice. We're not part of GOV.UK. Rules checked December 2026.</footer>
        <PageLinks />
      </main>
    </div>
  );
}
